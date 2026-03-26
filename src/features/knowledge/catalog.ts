export interface KnowledgeItem {
    name: string;
    overview: string;
}

export const DESIGN_PATTERNS_CATALOG: KnowledgeItem[] = [
    {
        name: "Gateway Architecture",
        overview:
            "A unified entry point for routing traffic across microservices. It handles cross-cutting concerns like security, rate limiting, and response aggregation. Often implemented using tools like Kong, Nginx, or AWS API Gateway.",
    },
    {
        name: "Service Decoupling",
        overview:
            "Breaking monolithic apps into isolated services focusing on single business domains. Each microservice manages its own database and communicates via REST, gRPC, or events. Tools: Kubernetes, Docker, Consul.",
    },
    {
        name: "Reactive Messaging",
        overview:
            "Asynchronous communication where producers emit events and consumers react to state changes. Enables loose coupling and high scalability. Core tools: Kafka, RabbitMQ, SNS/SQS.",
    },
    {
        name: "Read-Write Segregation (CQRS)",
        overview:
            "Separating the command model (writes) from the query model (reads). This allows for independent scaling and optimized performance for each path. Often paired with event sourcing.",
    },
    {
        name: "Centralized Traffic Control",
        overview:
            "An API Gateway acts as a reverse proxy, managing authentication, SSL termination, and protocol translation at the edge of the system.",
    },
    {
        name: "On-Demand Resource Fetching",
        overview:
            "The application checks the cache layer before querying the primary database. If data is missing (cache miss), it's fetched from the DB and stored for subsequent hits.",
    },
    {
        name: "Shared Messaging Hubs",
        overview:
            "A message hub decouples producers and consumers, allowing for reliable delivery and temporal decoupling. Supports point-to-point and pub/sub models.",
    },
    {
        name: "Geographic Cache Nodes",
        overview:
            "Distributed caching across multiple nodes to provide high availability and minimize latency. Uses consistent hashing for data partitioning and replication for redundancy.",
    },
    {
        name: "Data Horizontal Splitting",
        overview:
            "Partitioning data across multiple database instances (shards) to scale beyond the capacity of a single server. Strategies include range-based or hash-based partitioning.",
    },
];
