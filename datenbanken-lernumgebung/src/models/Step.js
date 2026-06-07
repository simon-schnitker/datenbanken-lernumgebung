export class Step {
    constructor({ title, text, helpText = null, blockType = null }) {
        this.title = title;
        this.text = text;
        this.helpText = helpText;
        this.blockType = blockType;
    }
}
