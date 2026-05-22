import { createClient } from "@supabase/supabase-js";
import { SupabaseVectorStore } from "@langchain/community/vectorstores/supabase";
import { Embeddings } from "@langchain/core/embeddings";
import { GoogleGenAI } from "@google/genai";
import { KnowledgeChunk } from "@/lib/ai/types";

class GeminiEmbeddings768 extends Embeddings {
  private ai: GoogleGenAI;
  constructor(apiKey: string) {
    super({});
    this.ai = new GoogleGenAI({ apiKey });
  }
  async embedQuery(text: string): Promise<number[]> {
    const r = await this.ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: text,
      config: { outputDimensionality: 768 },
    });
    return r.embeddings![0].values!;
  }
  async embedDocuments(texts: string[]): Promise<number[][]> {
    return Promise.all(texts.map((t) => this.embedQuery(t)));
  }
}

let vectorStore: SupabaseVectorStore | null = null;

function getVectorStore(): SupabaseVectorStore {
  if (vectorStore) return vectorStore;

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const embeddings = new GeminiEmbeddings768(process.env.GOOGLE_GENERATIVE_AI_API_KEY!);

  vectorStore = new SupabaseVectorStore(embeddings, {
    client: supabase,
    tableName: "knowledge_documents",
    queryName: "match_knowledge_documents",
  });

  return vectorStore;
}

export async function retrieveKnowledge(
  query: string,
  k = 4
): Promise<KnowledgeChunk[]> {
  try {
    if (!query.trim()) return [];

    const store = getVectorStore();
    const results = await store.similaritySearchWithScore(query, k);

    return results
      .filter(([, score]) => score >= 0.35)
      .map(([doc, score]) => ({
        content: doc.pageContent,
        source: doc.metadata.source ?? doc.metadata.title ?? "unknown",
        score,
      }));
  } catch (err) {
    console.error(
      JSON.stringify({
        event: "retrieval.failed",
        queryLen: query.length,
        k,
        message: err instanceof Error ? err.message : String(err),
      })
    );
    return [];
  }
}
