const { HfInference } = require('@huggingface/inference');
const hf = new HfInference(process.env.HUGGINGFACE_API_KEY);

const summarizeText = async (text) => {
    const response = await hf.summarization({
        model: 'facebook/bart-large-cnn',
        inputs: text,
        parameters: { max_length: 150 }
    })
    return response.summary_text;
}

module.exports = { summarizeText };
