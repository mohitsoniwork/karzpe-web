import "./globals.css";

export const metadata = {
  title: "KarzPe - Instant Loan Access",
  description: "Get instant loan access with KarzPe Card. Fast, secure loans up to ₹1 Lakh.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link href="https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
        <script defer src="https://checkout.razorpay.com/v1/checkout.js"></script>
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
