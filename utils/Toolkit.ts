import { RootState } from "../redux/store";
import { ValidateOptions, ValidationError, Schema } from "yup";

export const formatCurrency = (price: number, symbol: boolean = true, roundTo: number = 2): string => {
    let priceString = "";
    if (price < 0) {
        priceString += "-";
        price = Math.abs(price);
    }
    if (symbol) {
        priceString += "₹";
    }
    if (roundTo != -1) {
        price = round(price, roundTo)
    }
    priceString += price.toLocaleString('en-IN');
    return priceString;
}

const mapStateToApiProps = (rootState: RootState) => {
    const store = rootState.appState.store;
    return {
        token: rootState.appState.token,
        storeId: store ? store.id : null,
    };
};

const round = (value: number, precision: number): number => {
    //TODO: Fix round off issues in javascript
    let rounded = value;
    const multiplicator = Math.pow(10, precision);
    rounded = parseFloat((rounded * multiplicator).toFixed(11));
    rounded = (Math.round(rounded) / multiplicator);
    return +(rounded.toFixed(precision));
}

const mapValidationError = (error: ValidationError) => {
    if (error.inner.length == 0) {
        if (error.path) {
            return { [error.path]: error.errors };
        }
        return error.errors;
    }
    let errorObject: any = {};
    error.inner.forEach(validationError => {
        errorObject = {
            ...errorObject,
            ...mapValidationError(validationError)
        };
    });
    return errorObject;
}


const validate = (schema: Schema<any>, value: any, options?: ValidateOptions) => {
    try {
        const validateOptions = { abortEarly: false, ...options };
        schema.validateSync(value, validateOptions);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return mapValidationError(err);
        }
        throw err;
    }
    return {};
}

const uomCode = (uom: string) => {
    let unitCode: string = "";
    switch (uom) {
        case 'kilogram': unitCode = 'kg'; break;
        case 'piece': unitCode = 'pc'; break;
    }

    return unitCode;
};

const unique = (array: string[]) => {
    const seen: any = {};
    return array.filter((item) => {
        return seen[item] ? false : (seen[item] = true);
    });
}

const isPresent = (haystack: string[], needles: string[]) => {
    for (const needle of needles) {
        if (haystack.includes(needle)) {
            return true;
        }
    }
    return false;
}

const canWholesale = () => {
    
}

export default {
    formatCurrency, mapStateToApiProps, round, validate, uomCode,
    unique, isPresent
};
