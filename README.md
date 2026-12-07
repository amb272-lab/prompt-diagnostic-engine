
# Prompt Doctor

## Project Description
Prompt Doctor is a website that helps people improve their AI prompts. It checks prompts for common mistakes and gives suggestions to make them clearer and more effective.

The website uses HTML, CSS, JavaScript, and Bootstrap 5. All analysis happens directly in the browser.

## Features
- Analyzes prompts in real time.
- Gives prompts a quality score out of 100.
- Counts words and estimated tokens.
- Finds six common prompt problems.
- Highlights problem areas.
- Provides suggestions for improvement.
- Generates an improved version of the prompt.
- Includes weak and strong sample prompts.

## Six Diagnostic Rules

1. Vague Language: Finds unclear words like "good," "better," and "interesting."

2. Conversational Filler: Finds unnecessary phrases that make prompts longer.

3. Missing Output Format: Checks whether the user explains how they want the answer organized.

4. Missing Context: Checks whether the prompt provides enough background information or identifies an audience.

5. Negative Instructions: Finds instructions that focus on what the AI should not do instead of what it should do.

6. Conflicting Instructions: Looks for directions that contradict each other.

## Technologies Used
- HTML5
- CSS3
- Bootstrap 5
- JavaScript
- Regular Expressions

## AI Collaboration

I used AI as a small resource while working on this project. It helped me understand some JavaScript concepts, organize ideas, and troubleshoot a few issues. However, I completed most of the project myself, including building the website, testing the features, and making changes to the code. AI was used as a support tool rather than doing the entire project for me.

## How to Test
1. Open index.html using Live Server.
2. Click Load Weak Prompt.
3. Review the diagnostic results.
4. Click Improve My Prompt.
5. Review the improved version.
6. Click Load Strong Prompt.
7. Compare the scores and results.
8. Enter your own prompt to test the website.

## Limitations
The website uses JavaScript patterns and regular expressions to identify common problems. It does not use an actual AI model to understand prompts. The quality score and token count are estimates.
