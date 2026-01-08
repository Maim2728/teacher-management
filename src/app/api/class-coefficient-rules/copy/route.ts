import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST(request: NextRequest) {
    try {
        const { sourceYear, targetYear, notes, forceOverwrite } = await request.json();

        // Validate input
        if (!sourceYear || !targetYear) {
            return NextResponse.json(
                { error: 'sourceYear and targetYear are required' },
                { status: 400 }
            );
        }

        if (sourceYear === targetYear) {
            return NextResponse.json(
                { error: 'Source and target years cannot be the same' },
                { status: 400 }
            );
        }

        // Check if source year has rules
        const sourceRules = await prisma.classCoefficientRule.findMany({
            where: {
                academicYear: sourceYear,
                isActive: true,
            },
            orderBy: { minStudents: 'asc' },
        });

        if (sourceRules.length === 0) {
            return NextResponse.json(
                { error: `No active rules found for academic year ${sourceYear}` },
                { status: 404 }
            );
        }

        // Check if target year already has rules
        const existingTargetRules = await prisma.classCoefficientRule.findMany({
            where: {
                academicYear: targetYear,
            },
        });

        if (existingTargetRules.length > 0) {
            console.log(`Found ${existingTargetRules.length} existing rules in target year ${targetYear}:`,
                existingTargetRules.map(r => `${r.minStudents}-${r.maxStudents}: ${r.coefficient}`));

            if (forceOverwrite) {
                console.log(`Force overwrite enabled. Deleting ${existingTargetRules.length} existing rules...`);

                // Delete existing rules in target year
                await prisma.classCoefficientRule.deleteMany({
                    where: {
                        academicYear: targetYear,
                    },
                });

                console.log(`Successfully deleted ${existingTargetRules.length} existing rules`);
            } else {
                return NextResponse.json(
                    {
                        error: `Academic year ${targetYear} already has ${existingTargetRules.length} existing rules. Please remove them first or use force overwrite option.`,
                        existingRules: existingTargetRules.map(r => ({
                            minStudents: r.minStudents,
                            maxStudents: r.maxStudents,
                            coefficient: r.coefficient,
                            isActive: r.isActive
                        })),
                        suggestion: "Use forceOverwrite: true to replace existing rules"
                    },
                    { status: 409 }
                );
            }
        }

        // Copy rules to target year
        const copiedRules = [];
        console.log(`Starting to copy ${sourceRules.length} rules from ${sourceYear} to ${targetYear}`);

        for (const rule of sourceRules) {
            try {
                console.log(`Copying rule: ${rule.minStudents}-${rule.maxStudents} students, coefficient: ${rule.coefficient}`);

                const newRule = await prisma.classCoefficientRule.create({
                    data: {
                        academicYear: targetYear,
                        minStudents: rule.minStudents,
                        maxStudents: rule.maxStudents,
                        coefficient: rule.coefficient,
                        description: rule.description,
                        isActive: true,
                    },
                });
                copiedRules.push(newRule);
                console.log(`Successfully copied rule with ID: ${newRule.id}`);
            } catch (ruleError) {
                console.error(`Failed to copy rule (${rule.minStudents}-${rule.maxStudents}):`, ruleError);
                throw ruleError; // Re-throw to stop the process
            }
        }

        console.log(`Successfully copied all ${copiedRules.length} rules`);

        // Log the copy operation (optional - for audit trail)
        try {
            // Prepare simplified data for JSON storage
            const simplifiedData = copiedRules.map(rule => ({
                minStudents: rule.minStudents,
                maxStudents: rule.maxStudents,
                coefficient: rule.coefficient,
                description: rule.description || null,
                isActive: rule.isActive
            }));

            await prisma.coefficientHistory.create({
                data: {
                    sourceYear,
                    targetYear,
                    copiedCount: copiedRules.length,
                    copiedData: simplifiedData,
                    notes: notes || `Copied ${copiedRules.length} class coefficient rules from ${sourceYear} to ${targetYear}`,
                },
            });
        } catch (historyError) {
            console.warn('Failed to log copy operation:', historyError);
            // Don't fail the main operation if history logging fails
        }

        return NextResponse.json({
            success: true,
            message: `Successfully copied ${copiedRules.length} rules from ${sourceYear} to ${targetYear}`,
            copiedCount: copiedRules.length,
            copiedRules,
        }, { status: 201 });

    } catch (error: any) {
        console.error('Error copying class coefficient rules:', error);

        // Provide more specific error messages
        let errorMessage = 'Failed to copy class coefficient rules';

        if (error.code === 'P2002') {
            errorMessage = 'Duplicate constraint violation. Some rules may already exist in the target year.';
        } else if (error.code === 'P2025') {
            errorMessage = 'Related record not found. Please check if all required data exists.';
        } else if (error.message) {
            errorMessage = `Error: ${error.message}`;
        }

        return NextResponse.json(
            {
                error: errorMessage,
                details: error.message || 'Unknown error occurred',
                code: error.code || 'UNKNOWN_ERROR'
            },
            { status: 500 }
        );
    }
} 