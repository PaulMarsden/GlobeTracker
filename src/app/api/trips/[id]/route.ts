import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { TransportMode } from '@prisma/client'

// Validation schema for updates
const updateTripSchema = z.object({
  // Accept simple YYYY-MM-DD strings coming from the form
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  countryCode: z.string().min(2).max(3).optional(),
  countryName: z.string().min(1).optional(),
  transportMode: z.nativeEnum(TransportMode).optional(),
  notes: z.string().nullable().optional(),
  participantUserIds: z.array(z.string()).optional(), // Optional participant user IDs
})

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: { message: 'userId is required' } },
        { status: 400 }
      )
    }

    const trip = await prisma.trip.findFirst({
      where: { 
        id,
        participants: {
          some: {
            userId
          }
        }
      },
      include: {
        evidence: true,
        participants: {
          include: {
            user: true
          }
        }
      },
    })

    if (!trip) {
      return NextResponse.json(
        { error: { message: 'Trip not found' } },
        { status: 404 }
      )
    }

    return NextResponse.json({ data: trip })
  } catch (error) {
    console.error('Error fetching trip:', error)
    return NextResponse.json(
      { error: { message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')
    const body = await request.json()
    const validatedData = updateTripSchema.parse(body)

    if (!userId) {
      return NextResponse.json(
        { error: { message: 'userId is required' } },
        { status: 400 }
      )
    }

    // Build update data object
    const updateData: Record<string, unknown> = {}
    
    if (validatedData.startDate) {
      updateData.startDate = new Date(validatedData.startDate)
    }
    if (validatedData.endDate) {
      updateData.endDate = new Date(validatedData.endDate)
    }
    if (validatedData.countryCode) {
      updateData.countryCode = validatedData.countryCode
    }
    if (validatedData.countryName) {
      updateData.countryName = validatedData.countryName
    }
    if (validatedData.transportMode) {
      updateData.transportMode = validatedData.transportMode
    }
    if (validatedData.notes !== undefined) {
      updateData.notes = validatedData.notes
    }

    // Ensure we only update a trip the user participates in
    const participantTrip = await prisma.trip.findFirst({ 
      where: { 
        id,
        participants: {
          some: {
            userId
          }
        }
      } 
    })
    if (!participantTrip) {
      return NextResponse.json(
        { error: { message: 'Trip not found' } },
        { status: 404 }
      )
    }

    // Handle participant updates if provided
    if (validatedData.participantUserIds) {
      const currentParticipants = await prisma.tripParticipant.findMany({
        where: { tripId: id }
      })
      
      const currentUserIds = currentParticipants.map(p => p.userId)
      const newUserIds = validatedData.participantUserIds
      
      // Ensure current user is always included
      if (!newUserIds.includes(userId)) {
        newUserIds.push(userId)
      }
      
      // Remove participants no longer selected
      const toRemove = currentUserIds.filter(uid => !newUserIds.includes(uid))
      if (toRemove.length > 0) {
        await prisma.tripParticipant.deleteMany({
          where: {
            tripId: id,
            userId: { in: toRemove }
          }
        })
      }
      
      // Add new participants
      const toAdd = newUserIds.filter(uid => !currentUserIds.includes(uid))
      if (toAdd.length > 0) {
        await prisma.tripParticipant.createMany({
          data: toAdd.map(uid => ({
            tripId: id,
            userId: uid,
            role: uid === userId ? 'primary' : 'guest'
          }))
        })
      }
    }

    const trip = await prisma.trip.update({
      where: { id },
      data: updateData,
      include: { 
        evidence: true,
        participants: {
          include: {
            user: true
          }
        }
      },
    })

    return NextResponse.json({ data: trip })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: { message: 'Invalid input data', details: error.issues } },
        { status: 400 }
      )
    }

    if (error && typeof error === 'object' && 'code' in error) {
      // Handle Prisma errors
      if (error.code === 'P2025') {
        return NextResponse.json(
          { error: { message: 'Trip not found' } },
          { status: 404 }
        )
      }
      if (error.code === 'P2002') {
        return NextResponse.json(
          { error: { message: 'A trip with this data already exists' } },
          { status: 409 }
        )
      }
    }

    console.error('Error updating trip:', error)
    return NextResponse.json(
      { error: { message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: { message: 'userId is required' } },
        { status: 400 }
      )
    }

    // Check if user is a participant before deleting
    const participantTrip = await prisma.trip.findFirst({
      where: {
        id,
        participants: {
          some: {
            userId
          }
        }
      }
    })
    
    if (!participantTrip) {
      return NextResponse.json(
        { error: { message: 'Trip not found' } },
        { status: 404 }
      )
    }

    await prisma.trip.delete({
      where: { id },
    })

    return NextResponse.json({ data: { message: 'Trip deleted successfully' } })
  } catch (error) {
    if (error && typeof error === 'object' && 'code' in error) {
      // Handle Prisma errors
      if (error.code === 'P2025') {
        return NextResponse.json(
          { error: { message: 'Trip not found' } },
          { status: 404 }
        )
      }
    }

    console.error('Error deleting trip:', error)
    return NextResponse.json(
      { error: { message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

