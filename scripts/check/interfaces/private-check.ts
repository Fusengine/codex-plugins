/**
 * Types of the private data check.
 * @description SRP: types only.
 */

/** Something to look for, named by its kind: the value itself is never reported. */
export interface Detector {
	kind: string;
	/** Global regular expression. */
	regex: RegExp;
	/** True for a match that is a placeholder or an example. */
	allowed?: (match: RegExpExecArray) => boolean;
}

/** One finding of a file, without the value found. */
export interface Finding {
	line: number;
	kind: string;
}

/** Who is running the check, read at run time. */
export interface Identity {
	/** `git config user.name`. */
	name: string;
	/** `git config user.email`. */
	email: string;
	account: string;
	/** Home folder path. */
	home: string;
	/** Words given in PRIVATE_WORDS. */
	extra: string[];
	/** Company name and contact address: public, never reported. */
	company: string[];
}
