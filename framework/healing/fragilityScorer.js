class FragilityScorer {

    static score(strategy) {

        switch (strategy) {
            case "getByTestId": return 1.0;
            case "getByRole": return 0.8;
            case "getByLabel": return 0.7;
            case "getByPlaceholder": return 0.6;
            case "getByText": return 0.4;
            case "id": return 0.6;
            case "css": return 0.2;
            default: return 0.1;
        }
    }
}

module.exports = FragilityScorer;