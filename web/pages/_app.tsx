import type { AppProps } from "next/app";
import Head from "next/head";

export default function App({ Component, pageProps }: AppProps) {
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>AutoDoc - AI-Powered Documentation Generator</title>
      </Head>
      <Component {...pageProps} />
      <style jsx global>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0a0a0b; color: #e4e4e7; line-height: 1.6; }
        a { color: #60a5fa; text-decoration: none; }
        a:hover { text-decoration: underline; }
      `}</style>
    </>
  );
}
