/**
 * Command line of the check scripts: values and `--options`.
 */

/**
 * Stop with exit code 2: the check could not run.
 *
 * @param message - Reason, for the error output
 */
export function stop(message: string): never {
	console.error(message);
	process.exit(2);
}

/**
 * Read the arguments. Exits with code 2 on an unknown option.
 *
 * @param known - Options of the script, such as `--details`
 */
export function readArguments(known: string[]): { values: string[]; options: Set<string> } {
	const args = process.argv.slice(2);
	const options = args.filter((arg) => arg.startsWith("-"));
	const unknown = options.filter((option) => !known.includes(option));
	if (unknown.length > 0) stop(`Unknown option: ${unknown.join(", ")}\nKnown: ${known.join(", ")}`);
	return { values: args.filter((arg) => !arg.startsWith("-")), options: new Set(options) };
}
