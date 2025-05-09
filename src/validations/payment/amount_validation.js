// import Result from "../../common/result.js";

class RazerPayValidation {
    validateAmount(amount) {
        if (!amount || amount <= 0) {
            // return Result.failure('Amount must be greater than 0');
        }
        if (amount > 1000000) {
            // return Result.failure('Amount exceeds maximum limit');
        }
        // return Result.success(true);
        return true
    }
}
export default new RazerPayValidation()