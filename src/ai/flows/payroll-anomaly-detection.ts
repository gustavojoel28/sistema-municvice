'use server';

/**
 * @fileOverview Payroll anomaly detection AI agent.
 *
 * - payrollAnomalyDetection - A function that handles the payroll anomaly detection process.
 * - PayrollAnomalyDetectionInput - The input type for the payrollAnomalyDetection function.
 * - PayrollAnomalyDetectionOutput - The return type for the payrollAnomalyDetection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PayrollAnomalyDetectionInputSchema = z.object({
  employeeId: z.string().describe('The ID of the employee.'),
  currentPayroll: z.number().describe('The current payroll amount.'),
  previousPayrolls: z.array(z.number()).describe('An array of previous payroll amounts for the employee.'),
});
export type PayrollAnomalyDetectionInput = z.infer<typeof PayrollAnomalyDetectionInputSchema>;

const PayrollAnomalyDetectionOutputSchema = z.object({
  isAnomaly: z.boolean().describe('Whether or not the current payroll is an anomaly compared to previous payrolls.'),
  explanation: z.string().describe('An explanation of why the current payroll is or is not an anomaly.'),
});
export type PayrollAnomalyDetectionOutput = z.infer<typeof PayrollAnomalyDetectionOutputSchema>;

export async function payrollAnomalyDetection(input: PayrollAnomalyDetectionInput): Promise<PayrollAnomalyDetectionOutput> {
  return payrollAnomalyDetectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'payrollAnomalyDetectionPrompt',
  input: {schema: PayrollAnomalyDetectionInputSchema},
  output: {schema: PayrollAnomalyDetectionOutputSchema},
  prompt: `You are an expert in payroll analysis. You are responsible for detecting anomalies in payroll calculations.

You are given the current payroll amount for an employee, as well as a history of their previous payroll amounts.

Determine if the current payroll is an anomaly compared to the previous payrolls. An anomaly is defined as a significant deviation from the norm.

Consider factors such as salary changes, bonuses, deductions, and any other relevant information that may explain the deviation.

Provide a clear explanation of why the current payroll is or is not an anomaly.

Employee ID: {{{employeeId}}}
Current Payroll: {{{currentPayroll}}}
Previous Payrolls: {{{previousPayrolls}}}

Based on this information, determine if the current payroll is an anomaly and provide an explanation.
`,
});

const payrollAnomalyDetectionFlow = ai.defineFlow(
  {
    name: 'payrollAnomalyDetectionFlow',
    inputSchema: PayrollAnomalyDetectionInputSchema,
    outputSchema: PayrollAnomalyDetectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
