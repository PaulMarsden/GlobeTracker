import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';

const deleteResidencyRuleSchema = z.object({
  userId: z.string().min(1),
});

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { searchParams } = new URL(request.url);
    const rawParams = {
      userId: searchParams.get('userId'),
    };

    const validatedParams = deleteResidencyRuleSchema.parse(rawParams);

    // Verify user exists
    const user = await prisma.user.findUnique({
      where: { id: validatedParams.userId },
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
        id: params.id,
        userId: validatedParams.userId,
      },
    });

    if (!existingRule) {
      return NextResponse.json(
        { error: { message: 'Residency rule not found' } },
        { status: 404 }
      );
    }

    // Soft delete by setting active to false
    const rule = await prisma.residencyRule.update({
      where: { id: params.id },
      data: { active: false },
    });

    return NextResponse.json({ data: rule });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: { message: 'Invalid query parameters', details: error.issues } },
        { status: 400 }
      );
    }

    console.error('Error deleting residency rule:', error);
    return NextResponse.json(
      { error: { message: 'Internal server error' } },
      { status: 500 }
    );
  }
}
