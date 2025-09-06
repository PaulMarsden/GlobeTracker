import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { TransportMode } from '@prisma/client'

// Validation schemas
const createTripSchema = z.object({
  startDate: z.string().datetime(),
  endDate: z.string().datetime(),
  countryCode: z.string().min(2).max(3),
  countryName: z.string().min(1),
  transportMode: z.nativeEnum(TransportMode),
  notes: z.string().nullable().optional(),
  userId: z.string().min(1), // Required userId
  participantUserIds: z.array(z.string()).optional(), // Optional participant user IDs
})

const tripFiltersSchema = z.object({
  from: z.string().optional(),
  to: z.string().optional(),
  countryCode: z.string().optional(),
  userId: z.string().min(1), // Required userId
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const rawFilters = {
      from: searchParams.get('from') || undefined,
      to: searchParams.get('to') || undefined,
      countryCode: searchParams.get('countryCode') || undefined,
      userId: searchParams.get('userId') || undefined,
    }

    const filters = tripFiltersSchema.parse(rawFilters)

    // Build where clause (creator is not required for reads; scoped by participants below)
    const where: Record<string, unknown> = {}
    
    if (filters.from || filters.to) {
      where.startDate = {}
      const startClause = where.startDate as { gte?: Date; lte?: Date }
      if (filters.from) {
        startClause.gte = new Date(filters.from)
      }
      if (filters.to) {
        startClause.lte = new Date(filters.to)
      }
      where.startDate = startClause
    }

    if (filters.countryCode) {
      where.countryCode = filters.countryCode
    }

    const trips = await prisma.trip.findMany({
      where: {
        ...where,
        participants: {
          some: {
            userId: filters.userId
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
      orderBy: {
        startDate: 'desc',
      },
    })

    return NextResponse.json({
      data: trips,
      meta: { count: trips.length },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: { message: 'Invalid query parameters', details: error.issues } },
        { status: 400 }
      )
    }

    console.error('Error fetching trips:', error)
    return NextResponse.json(
      { error: { message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createTripSchema.parse(body)

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: validatedData.userId },
    })

    if (!user) {
      return NextResponse.json(
        { error: { message: 'User not found' } },
        { status: 404 }
      )
    }

    // Ensure current user is included in participants
    const participantIds = validatedData.participantUserIds || []
    if (!participantIds.includes(validatedData.userId)) {
      participantIds.push(validatedData.userId)
    }

    const trip = await prisma.trip.create({
      data: {
        startDate: new Date(validatedData.startDate),
        endDate: new Date(validatedData.endDate),
        countryCode: validatedData.countryCode,
        countryName: validatedData.countryName,
        transportMode: validatedData.transportMode,
        notes: validatedData.notes || null,
        userId: validatedData.userId, // Include userId
        participants: {
          create: participantIds.map(userId => ({
            userId,
            role: userId === validatedData.userId ? 'primary' : 'guest'
          }))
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

    return NextResponse.json({ data: trip }, { status: 201 })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: { message: 'Invalid input data', details: error.issues } },
        { status: 400 }
      )
    }

    if (error && typeof error === 'object' && 'code' in error) {
      // Handle Prisma errors
      if (error.code === 'P2002') {
        return NextResponse.json(
          { error: { message: 'A trip with this data already exists' } },
          { status: 409 }
        )
      }
    }

    console.error('Error creating trip:', error)
    return NextResponse.json(
      { error: { message: 'Internal server error' } },
      { status: 500 }
    )
  }
}

