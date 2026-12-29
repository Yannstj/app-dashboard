import AirplaneTiltIcon from 'phosphor-svelte/lib/AirplaneTiltIcon';
import AvocadoIcon from 'phosphor-svelte/lib/AvocadoIcon';
import BarbellIcon from 'phosphor-svelte/lib/BarbellIcon';
import BookOpenIcon from 'phosphor-svelte/lib/BookOpenIcon';
import BookOpenTextIcon from 'phosphor-svelte/lib/BookOpenTextIcon';
import CheckCircleIcon from 'phosphor-svelte/lib/CheckCircleIcon';
import ChartBarIcon from 'phosphor-svelte/lib/ChartBarIcon';
import CookieIcon from 'phosphor-svelte/lib/CookieIcon';
import FilmSlateIcon from 'phosphor-svelte/lib/FilmSlateIcon';
import GearSixIcon from 'phosphor-svelte/lib/GearSixIcon';
import NotePencilIcon from 'phosphor-svelte/lib/NotePencilIcon';
import PaperclipIcon from 'phosphor-svelte/lib/PaperclipIcon';
import RepeatIcon from 'phosphor-svelte/lib/RepeatIcon';
import SparkleIcon from 'phosphor-svelte/lib/SparkleIcon';

export type NavigationItem = {
	label: string;
	icon: typeof PaperclipIcon;
	// Without href the page does not exist yet: the entry is shown greyed out
	href?: string;
};

export type NavigationSection = {
	title: string;
	items: NavigationItem[];
};

// Kept apart from the sections: shown at the bottom of the menu
export const statsEntry: NavigationItem = { label: 'Stats', icon: ChartBarIcon, href: '/stats' };
export const settingsEntry: NavigationItem = {
	label: 'Settings',
	icon: GearSixIcon,
	href: '/settings'
};

export const navigationSections: NavigationSection[] = [
	{
		title: 'Daily',
		items: [
			{ label: 'My Planner', icon: PaperclipIcon, href: '/planner' },
			{ label: 'Habit Tracker', icon: CheckCircleIcon, href: '/habits' },
			{ label: 'Journal', icon: BookOpenTextIcon, href: '/journal' }
		]
	},
	{
		title: 'Goals',
		items: [
			{ label: 'Goals & Vision Boards', icon: SparkleIcon, href: '/goals' },
			{ label: 'Routines', icon: RepeatIcon, href: '/routines' },
			{ label: 'Note to Self', icon: NotePencilIcon, href: '/note-to-self' }
		]
	},
	{
		title: 'Wellness',
		items: [
			{ label: 'Workouts', icon: BarbellIcon, href: '/workouts' },
			{ label: 'Meals & Groceries', icon: AvocadoIcon, href: '/meals-groceries' },
			{ label: 'My Recipes', icon: CookieIcon, href: '/recipes' }
		]
	},
	{
		title: 'Personal',
		items: [
			{ label: 'Book', icon: BookOpenIcon, href: '/books' },
			{ label: 'TV/Movies', icon: FilmSlateIcon, href: '/tv-movies' },
			{ label: 'Travel Plans', icon: AirplaneTiltIcon, href: '/travel' }
		]
	}
];
