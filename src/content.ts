export const graphs = [
  [2, 'Mecklenburg County economic overview',
    'Across Mecklenburg County census tracts, poverty averaged **10.47%** and unemployment averaged **4.26%**. The average of tract median household incomes was **$97,133**.'],
  [3, 'Wake County economic overview',
    'Wake County census tracts averaged **8.64%** poverty and **4.02%** unemployment. Median household income averaged **$111,720** across tracts, higher than in Mecklenburg.'],
  [4, 'Mecklenburg vs. Wake County',
    'Wake’s average tract median household income was **$14,587 higher** than Mecklenburg’s. The gap in average unemployment rates was much smaller at **0.24 percentage points**.'],
  [5, 'Average poverty rate comparison',
    'Across **532 census tracts**, the average poverty rate was **10.47%** in Mecklenburg and **8.64%** in Wake. That’s a gap of **1.83 percentage points**, with each tract weighted equally.'],
  [8, 'Poverty rates near and far from data centers',
    'Poverty rates averaged higher within 5 km of a data center than at least 20 km away. The near and far averages were **14.51% vs. 2.35%** in Mecklenburg and **9.38% vs. 5.81%** in Wake.'],
  [9, 'Household income near and far from data centers',
    'Tracts within 5 km of a data center had lower median household incomes on average than those at least 20 km away. The near and far averages were **$74,407 vs. $174,020** in Mecklenburg and **$107,151 vs. $127,455** in Wake.'],
  [10, 'Economic correlations and data center distance',
    'In both counties, greater distance from a data center was weakly associated with lower poverty **(r = −0.21)** and showed little relationship with unemployment **(r = −0.03)**. The positive correlation with income was stronger in Mecklenburg **(r = 0.30)** than in Wake **(r = 0.16)**.'],
] as const

export const credentials = [
  {id:'ibm', title:'AI Fundamentals', issuer:'IBM SkillsBuild', date:'November 2026'},
  {id:'datacamp', title:'Introduction to SQL', issuer:'DataCamp', date:'December 2026'}
]
export const project = {
  title:'The Economic Impact of Data Centers',
  description:'Exploring the relationship between data center proximity, poverty, unemployment and household income across North Carolina communities.',
  details:[['NC','Geographic focus'],['2','Counties compared'],['2026','Research year']],
  tools:['Python','Pandas','Statsmodels','Statistical Analysis']
}
