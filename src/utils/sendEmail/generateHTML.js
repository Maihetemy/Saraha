export const template = ({ code, subject, name, title = "Signup Successful 🎉", text = "Thank you for signing up!" }) => `<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8" />
    <title>${subject}</title>
    <style>
        body {
            font-family: Arial, Helvetica, sans-serif;
            background-color: #f4f6f8;
            margin: 0;
            padding: 0;
        }

        .container {
            max-width: 500px;
            margin: 60px auto;
            background: #ffffff;
            padding: 25px;
            border-radius: 10px;
            box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
            text-align: center;
        }

        h1 {
            color: #2c3e50;
        }

        .info {
            margin-top: 20px;
            text-align: left;
        }

        .info p {
            font-size: 16px;
            margin: 10px 0;
        }

        .label {
            font-weight: bold;
            color: #555;
        }

        .code {
            background-color: #f1f1f1;
            padding: 10px;
            border-radius: 6px;
            font-size: 18px;
            letter-spacing: 2px;
            text-align: center;
            margin-top: 10px;
        }
    </style>
</head>

<body>

    <div class="container">
        <h1>${title}</h1>
        <p>${text}</p>

        <div class="info">
            <p><span class="label">Name: ${name}</span></p>
            <p><span class="label">Subject: ${subject}</span></p>
            <p class="label">Your Code:</p>
            <div class="code">${code}</div>
        </div>
    </div>

</body>

</html>`