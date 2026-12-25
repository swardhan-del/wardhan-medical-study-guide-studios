// Reporting categories mirror the existing grading contract, not learner outcomes.
export function assessmentCategory(checkpoint) {
  if (!checkpoint) return 'contextual';
  if (['single', 'boolean', 'multiple', 'numeric'].includes(checkpoint.type)) return 'objectiveScored';
  if (checkpoint.type === 'short') return 'exactTerm';
  if (checkpoint.type === 'self-review') return 'selfReview';
  return 'unclassified';
}

export function summarizeAssessments(entries) {
  const categories = new Map();
  for (const { item, checkpoint } of entries) {
    const category = assessmentCategory(checkpoint);
    if (categories.has(item.id) && categories.get(item.id) !== category)
      throw new Error(`Conflicting assessment categories for ${item.id}`);
    categories.set(item.id, category);
  }
  const result = { registeredItems: categories.size, objectiveScored: 0, exactTerm: 0, selfReview: 0, contextual: 0, unclassified: 0 };
  for (const category of categories.values()) result[category]++;
  return result;
}
