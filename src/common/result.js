export default class Result {
    constructor(isSuccess, value, error) {
        this._isSuccess = isSuccess;
        this._value = value;
        this._error = error;
    }

    static success(value) {
        return new Result(true, value, null);
    }
    static failure(error) {
        return new Result(false, null, error);
    }

    get isSuccess() {
        return this._isSuccess;
    }

    get isFailure() {
        return !this._isSuccess;
    }

    get value() {
        if (!this._isSuccess) {
            throw new Error('Cannot get value from failed result');
        }
        return this._value;
    }

    get error() {
        if (this._isSuccess) {
            throw new Error('Cannot get error from successful result');
        }
        return this._error;
    }

    map(fn) {
        if (this._isSuccess) {
            return Result.success(fn(this._value));
        }
        return Result.failure(this._error);
    }

    flatMap(fn) {
        if (this._isSuccess) {
            return fn(this._value);
        }
        return Result.failure(this._error);
    }
}
