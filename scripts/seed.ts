import { createClient } from "@supabase/supabase-js";
import { GoogleGenerativeAI } from "@google/generative-ai";
import * as dotenv from "dotenv";

dotenv.config({ path: ".env.local" });

const KNOWLEDGE_ENTRIES = [
    {
        name: "Gateway Architecture",
        overview: "A unified entry point for routing traffic across microservices. It handles cross-cutting concerns like security, rate limiting, and response aggregation. Often implemented using tools like Kong, Nginx, or AWS API Gateway. The Backend-for-Frontend pattern uses separate gateways for different client types. API gateways also handle versioning, circuit breaking, and observability through access logging.",
    },
    {
        name: "Service Decoupling",
        overview: "Breaking monolithic apps into isolated services focusing on single business domains. Each microservice manages its own database and communicates via REST, gRPC, or events. Key principles include single responsibility, bounded contexts from DDD, and decentralized data management. Tools: Kubernetes, Docker, Consul, and service meshes like Istio provide the orchestration layer.",
    },
    {
        name: "Reactive Messaging",
        overview: "Asynchronous communication where producers emit events and consumers react to state changes. Enables loose coupling and high scalability. Core components: Kafka for high-throughput streaming, RabbitMQ for feature-rich AMQP, SNS/SQS for AWS-native workloads. Event schemas should be versioned for backward compatibility and saga patterns coordinate distributed transactions.",
    },
    {
        name: "Read-Write Segregation",
        overview: "CQRS separates the command model (writes) from the query model (reads). This allows independent scaling and optimized data models for each path. Pairs naturally with Event Sourcing where commands produce events that update both write store and read projections. Eventual consistency must be managed carefully through compensating transactions and idempotent consumers.",
    },
    {
        name: "Centralized Traffic Control",
        overview: "Distributes incoming network traffic across multiple backend servers. Improves availability, scalability, and fault tolerance. Common algorithms: round-robin, least connections, IP hash. Layer 4 balancers operate at transport level, Layer 7 at application level. Health checks continuously monitor backends. Session persistence available when stateful connections are needed.",
    },
    {
        name: "On-Demand Resource Fetching",
        overview: "The application checks the cache layer before querying the primary database. On cache miss, data is fetched from the DB and stored for subsequent requests. Alternative strategies include Write-Through and Write-Behind. Redis and Memcached are common implementations. TTL policies, eviction strategies, and stampede prevention are critical for production deployments.",
    },
    {
        name: "Shared Messaging Hubs",
        overview: "A message hub decouples producers and consumers, allowing for reliable delivery and temporal decoupling. Supports point-to-point and pub/sub models. Features include guaranteed delivery, FIFO ordering, deduplication, dead letter queues, and backpressure mechanisms. Consumer groups enable parallel processing with partition-based load balancing.",
    },
    {
        name: "Geographic Cache Nodes",
        overview: "Distributed caching across multiple nodes for high availability and low latency. Uses consistent hashing for data partitioning. Redis Cluster and Memcached are leading implementations. Strategies include cache warming, event-driven invalidation, and penetration protection with bloom filters. Binary serialization formats outperform JSON at scale.",
    },
    {
        name: "Data Horizontal Splitting",
        overview: "Partitioning data across multiple database instances to scale beyond single server capacity. Strategies: range-based, hash-based, directory-based, and geographic sharding. Critical considerations include shard key selection, cross-shard joins, distributed transactions, and rebalancing. Tools: Vitess, Citus, CockroachDB. Connection pooling and query routing manage traffic distribution.",
    },
];

async function computeVector(
    engine: GoogleGenerativeAI,
    content: string
): Promise<number[]> {
    try {
        const processor = engine.getGenerativeModel({ model: "models/gemini-embedding-001" });
        const result = await processor.embedContent(content);
        return result.embedding.values;
    } catch (err: any) {
        console.error("Vector computation error:", err.message);
        throw err;
    }
}

async function populateKnowledgeBase() {
    const dbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const dbKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const aiKey = process.env.GEMINI_API_KEY;

    if (!dbUrl || !dbKey) {
        console.error("Database credentials are missing. Check NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
        process.exit(1);
    }

    if (!aiKey) {
        console.error("AI key is missing. Set GEMINI_API_KEY in .env.local.");
        process.exit(1);
    }

    const db = createClient(dbUrl, dbKey);
    const ai = new GoogleGenerativeAI(aiKey);

    console.log("Scanning existing knowledge entries...");
    const { data: existing } = await db
        .from("architecture_patterns")
        .select("title");

    const knownNames = new Set(
        (existing || []).map((row: { title: string }) => row.title)
    );

    const pendingEntries = KNOWLEDGE_ENTRIES.filter(
        (entry) => !knownNames.has(entry.name)
    );

    if (pendingEntries.length === 0) {
        console.log("Knowledge base is already complete. No new entries needed.");
        return;
    }

    console.log(`Inserting ${pendingEntries.length} new knowledge entries...`);

    for (const entry of pendingEntries) {
        const vectorInput = `${entry.name}: ${entry.overview}`;
        console.log(`  Computing vector for "${entry.name}"...`);

        const vector = await computeVector(ai, vectorInput);

        const { error } = await db.from("architecture_patterns").insert({
            title: entry.name,
            description: entry.overview,
            embedding: vector,
        });

        if (error) {
            console.error(`  Failed to insert "${entry.name}":`, error.message);
        } else {
            console.log(`  Inserted "${entry.name}" (${vector.length} dimensions)`);
        }

        await new Promise((resolve) => setTimeout(resolve, 600));
    }

    console.log("Knowledge base population complete.");
}

populateKnowledgeBase().catch(console.error);
