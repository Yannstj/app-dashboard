export type GoalHorizon = 'short_term' | 'long_term';

export type GoalStatus =
	| 'not_started'
	| 'getting_started'
	| 'in_process'
	| 'gaining_momentum'
	| 'on_hold'
	| 'accomplished';

export type GoalDraft = {
	horizon: GoalHorizon;
	emoji: string;
	title: string;
	imageUrl: string;
	status: GoalStatus;
};

export type Goal = GoalDraft & { id: string };

export type VisionBoardImage = {
	id: string;
	imageUrl: string;
};
