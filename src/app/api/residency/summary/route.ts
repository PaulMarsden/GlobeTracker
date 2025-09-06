import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { residencySummary } from '@/lib/residency';

// Validation schema for query parameters
const summaryQuerySchema = z.object({
  userId: z.string().min(1),
  asOf: z.string().datetime().optional(), // ISO string, defaults to now
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawParams = {
      userId: searchParams.get('userId'),
      asOf: searchParams.get('asOf') || undefined,
    };

    const params = summaryQuerySchema.parse(rawParams);

    // Parse asOf date if provided, otherwise use current date
    const asOf = params.asOf ? new Date(params.asOf) : new Date();

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: params.userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: { message: 'User not found' } },
        { status: 404 }
      );
    }

    // Get residency summary
    const summary = await residencySummary(params.userId, asOf);

    return NextResponse.json({
      data: summary,
      meta: {
        userId: params.userId,
        asOf: asOf.toISOString(),
        count: summary.length,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: { message: 'Invalid query parameters', details: error.issues } },
        { status: 400 }
      );
    }

    console.error('Error fetching residency summary:', error);
    return NextResponse.json(
      { error: { message: 'Internal server error' } },
      { status: 500 }
    );
  }
}
