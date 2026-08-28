export type ChangeLevel = 'low' | 'medium' | 'high' | 'critical';
export type ChangeType = 'added' | 'removed' | 'modified';
export type PolicyChange = { id:string; title:string; changeType:ChangeType; plainEnglish:string; beforeMeaning:string; afterMeaning:string; whyItMatters:string; affectedGroups:string[]; impactScore:number; impactLevel:ChangeLevel; confidence:number; category:string; userAction?:string; before:string; after:string; };
export type AnalysisResponse = { documentSummary:{ previousName:string; newName:string; sections:number }; changes:PolicyChange[]; metrics:{ meaningfulChanges:number; highImpact:number; affectedGroups:number; changedPercent:number }; audiences:string[]; categories:string[]; topChanges:PolicyChange[]; demo?:boolean; };
