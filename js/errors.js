export function friendlyError(error) {
    switch (error.code) {
            case '23505':
                return "That already exists.";
            case '23502':
                return "A required field is missing.";
            case '23514':
                return "Check constraint.";
            case '23503':
                return "The value you entered is already linked to other records.";
            case '42501':
                return "You don't have permission. Try logging in again.";
            default:
                return "General error.";
        }
}