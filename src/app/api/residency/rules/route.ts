import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

// Validation schemas
const createResidencyRuleSchema = z.object({
  userId: z.string().min(1),
  countryCode: z.string().min(2).max(3),
  ruleType: z.enum(['MAX', 'MIN']),
  windowType: z.enum(['TAX_YEAR', 'ROLLING_12M', 'CAL_YEAR']),
  windowAnchor: z.string().optional(),
  thresholdDays: z.number().min(1).max(365),
  notes: z.string().optional(),
});

const updateResidencyRuleSchema = createResidencyRuleSchema.partial().extend({
  id: z.string().min(1),
});

const residencyRuleFiltersSchema = z.object({
  userId: z.string().min(1),
  active: z.string().optional(),
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawFilters = {
      userId: searchParams.get('userId'),
      active: searchParams.get('active'),
    };

    const filters = residencyRuleFiltersSchema.parse(rawFilters);

    const where: Record<string, unknown> = {
      userId: filters.userId,
    };

    if (filters.active !== undefined) {
      where.active = filters.active === 'true';
    }

    const rules = await prisma.residencyRule.findMany({
      where,
      orderBy: {
        countryCode: 'asc',
      },
    });

    return NextResponse.json({
      data: rules,
      meta: { count: rules.length },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: { message: 'Invalid query parameters', details: error.issues } },
        { status: 400 }
      );
    }

    console.error('Error fetching residency rules:', error);
    return NextResponse.json(
      { error: { message: 'Internal server error' } },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = createResidencyRuleSchema.parse(body);

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: validatedData.userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: { message: 'User not found' } },
        { status: 404 }
      );
    }

    // Check if a rule already exists for this user and country
    const existingRule = await prisma.residencyRule.findFirst({
      where: {
        userId: validatedData.userId,
        countryCode: validatedData.countryCode,
        active: true,
      },
    });

    if (existingRule) {
      return NextResponse.json(
        { error: { message: 'An active rule already exists for this country' } },
        { status: 409 }
      );
    }

    const rule = await prisma.residencyRule.create({
      data: {
        userId: validatedData.userId,
        countryCode: validatedData.countryCode,
        ruleType: validatedData.ruleType,
        windowType: validatedData.windowType,
        windowAnchor: validatedData.windowAnchor || null,
        thresholdDays: validatedData.thresholdDays,
        notes: validatedData.notes || null,
      },
    });

    return NextResponse.json({ data: rule }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: { message: 'Invalid input data', details: error.issues } },
        { status: 400 }
      );
    }

    console.error('Error creating residency rule:', error);
    return NextResponse.json(
      { error: { message: 'Internal server error' } },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = updateResidencyRuleSchema.parse(body);

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: validatedData.userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: { message: 'User not found' } },
        { status: 404 }
      );
    }

    // Verify rule exists and belongs to user
    const existingRule = await prisma.residencyRule.findFirst({
      where: {
        id: validatedData.id,
        userId: validatedData.userId,
      },
    });

    if (!existingRule) {
      return NextResponse.json(
        { error: { message: 'Residency rule not found' } },
        { status: 404 }
      );
    }

    // If updating country code, check for conflicts
    if (validatedData.countryCode && validatedData.countryCode !== existingRule.countryCode) {
      const conflictingRule = await prisma.residencyRule.findFirst({
        where: {
          userId: validatedData.userId,
          countryCode: validatedData.countryCode,
          active: true,
          id: { not: validatedData.id },
        },
      });

      if (conflictingRule) {
        return NextResponse.json(
          { error: { message: 'An active rule already exists for this country' } },
          { status: 409 }
        );
      }
    }

    const { id, ...updateData } = validatedData;
    const rule = await prisma.residencyRule.update({
      where: { id },
      data: updateData,
    });

    return NextResponse.json({ data: rule });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: { message: 'Invalid input data', details: error.issues } },
        { status: 400 }
      );
    }

    console.error('Error updating residency rule:', error);
    return NextResponse.json(
      { error: { message: 'Internal server error' } },
      { status: 500 }
    );
  }
}
