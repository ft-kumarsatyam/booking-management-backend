export default class {
    constructor() {
        this.allowedCurrencies = ['INR', 'USD', 'EUR'];
    }
    validate(currency) {
        if (!currency || !this.allowedCurrencies.includes(currency.toUpperCase())) {
            return Result.failure(`Currency must be one of: ${this.allowedCurrencies.join(', ')}`);
        }
        return Result.success(true);
    }
}
