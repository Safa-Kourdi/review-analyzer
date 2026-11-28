# Arabic Review Analyzer

A web app that classifies Arabic customer reviews as positive or negative and shows which words drove the decision.

The sentiment model was **trained** from scratch** (Python, scikit-learn) and then exported to JSON, so it runs **entirely in the browser\*\*, with no backend and no paid API.

**Live demo:** review-analyzer-sigma.vercel.app


## Features

- **Single review analysis:** verdict (positive, negative, neutral), model confidence, and the influential words highlighted inside the review.
- **Batch analysis:** paste many reviews or upload a `.txt` file, then filter, search and page through the results.
- **Dashboard:** sentiment distribution and the most frequent positive and negative words.
- **History:** the last 100 analyzed reviews, with delete confirmation.
- Full RTL Arabic interface (Material UI, Cairo font).


## Screenshots

### Single review analysis


![Analyze a review](docs/analyze1.png)




![Analyze a review with highlighted words](docs/analyze2.png)



### Batch analysis


![Batch analysis](docs/batch1.png)




![Batch analysis results](docs/batch2.png)



### Dashboard


![Dashboard](docs/dashboard.png)



### History


![History](docs/log.png)


## How the model works

| Step     | Details                                                                                                                                                                                                                |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Data     | [HARD (Hotel Arabic-Reviews Dataset)](https://github.com/elnagara/HARD-Arabic-Dataset), about 105k hotel reviews. 4 and 5 stars are positive, 1 and 2 stars are negative (the balanced version has no 3-star reviews). |
| Cleaning | Arabic normalization: remove diacritics and tatweel, unify alef and ya forms, keep Arabic letters only, drop empty and duplicate reviews (103,591 kept).                                                               |
| Features | TF-IDF on words and word pairs, 30,000 features.                                                                                                                                                                       |
| Model    | Logistic Regression.                                                                                                                                                                                                   |
| Result   | **93.83% accuracy** on a held-out 20% test set (20,719 reviews), with balanced precision and recall for both classes.                                                                                                  |
| Export   | Word weights and IDF values are saved to `public/model.json`. The same math (TF-IDF, then weighted sum, then sigmoid) is implemented in JavaScript in `src/lib/sentiment.js`.                                          |

"Neutral" is not a trained class. It is shown when the model is unsure (positive probability between 0.35 and 0.65).

The highlighted words are the contribution of each word (its weight times its TF-IDF value), so the explanation comes straight from the model.

## Limitations

- Trained on **hotel reviews** in mostly Modern Standard Arabic. Accuracy is lower on dialects and on other domains such as restaurants or products.
- Labels come from star ratings, so some training data is noisy (for example a positive text with a low rating).
- Negation and sarcasm are only partly handled.

## Tech stack

React, Vite, Material UI (RTL), React Router, Recharts. Training: Python, pandas, scikit-learn.

## Run locally

```bash
npm install
npm run dev
```

## Retrain the model

The training scripts are in [`training/`](training/):

```bash
cd training
pip install scikit-learn pandas
python download_data.py   # download the dataset
python prepare.py         # clean the text
python train.py           # train and evaluate
python export.py          # write model.json
```

Copy the generated `model.json` to `public/model.json`.

## Privacy

Everything runs in your browser. The history and batch results are stored in `localStorage` on your device only.

## Credits

Dataset: HARD, Hotel Arabic-Reviews Dataset (Elnagar et al.).

GitHub (https://github.com/elnagara/HARD-Arabic-Dataset)
GitHub - elnagara/HARD-Arabic-Dataset: Hotels Arabic-Reviews Dataset
Hotels Arabic-Reviews Dataset. Contribute to elnagara/HARD-Arabic-Dataset development by creating an account on GitHub.
