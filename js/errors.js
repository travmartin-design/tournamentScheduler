export function friendlyError(error) {
    switch (error.code) {
        case '23505':
            return 'That already exists.';
        case '23502':
            return 'A required field is missing.';
        case '23514':
            return "That value isn't allowed.";
        case '23503':
            return 'The value you entered is already linked to other records.';
        case '42501':
            return "You don't have permission to do that.";
        default:
            return 'Something went wrong. Please try again.';
    }
}
