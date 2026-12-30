import type { Question } from '../types.js';

const TS = '2026-12-30T13:05:00.000Z';
const BATCH = 'MS-DISC-30-V3';
const CONCEPT = 'microservices.architecture-and-communication.service-discovery';

function q(
  partial: Omit<
    Question,
    | 'conceptId'
    | 'trackId'
    | 'groupName'
    | 'sourceBatch'
    | 'status'
    | 'createdAt'
    | 'updatedAt'
    | 'options'
    | 'correctAnswers'
    | 'designStages'
    | 'followUps'
    | 'rubric'
    | 'tags'
    | 'codeSnippet'
    | 'codeLang'
    | 'hint'
    | 'mentalModel'
  > & {
    codeSnippet?: string;
    codeLang?: Question['codeLang'];
    hint?: string;
    mentalModel?: string;
    followUps?: Question['followUps'];
    rubric?: string[];
    tags?: string[];
    options?: Question['options'];
    correctAnswers?: string[];
  },
): Question {
  return {
    conceptId: CONCEPT,
    trackId: 'microservices',
    groupName: 'Architecture and communication',
    codeSnippet: '',
    codeLang: 'text',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Microservices', 'Service Discovery'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SERVICE_DISCOVERY_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-DISC-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Containers and pods receive new IP addresses every time they restart or scale.',
    mentalModel:
      'Service discovery lets microservices find each other using stable logical names like payment-service instead of hardcoded IPs, dynamically resolving to healthy running instances.',
    question: 'What is **Service Discovery**, and why can\'t microservices hardcode IP addresses?',
    answerMarkdown: `In cloud environments like Kubernetes or AWS, pods constantly restart, crash, and auto-scale—receiving **new IP addresses** every time. Hardcoding \`http://10.0.1.42:8080\` breaks as soon as that instance is replaced.

**Service discovery** acts like a live phonebook: callers use a stable logical name such as \`http://payment-service\`, and discovery resolves it to currently healthy instance IPs automatically.`,
    codeSnippet: `// Fragile: breaks on restart or scale-out
webClient.get().uri("http://10.0.1.42:8080/payments");

// Dynamic: resolved to a healthy instance via service discovery
webClient.get().uri("http://payment-service/payments");`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery', 'Foundation'],
  }),
  q({
    questionId: 'MS-DISC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Who picks the target instance IP: the calling app or the infrastructure?',
    mentalModel:
      'In client-side discovery (e.g., Eureka), the caller fetches instance IPs from the registry and chooses one locally. In server-side discovery (e.g., Kubernetes Service), the caller hits a stable address and the platform routes traffic to a healthy pod.',
    question: 'What are the two types of Service Discovery: **Client-Side** vs **Server-Side**?',
    answerMarkdown: `The difference is **who** queries the registry and picks an instance:

\`\`\`text
Client-side (Eureka):
  OrderService --(1. fetch IPs)--> [Eureka]
  OrderService --(2. pick & call)--> [Payment Pod 2]

Server-side (Kubernetes Service / ALB):
  OrderService --(http://payment-service)--> [K8s Service / LB] --> [Payment Pod 2]
\`\`\`

| Aspect | Client-Side (Eureka) | Server-Side (Kubernetes / ALB) |
|---|---|---|
| **App needs SDK?** | Yes (discovery client) | No (language-agnostic) |
| **Network hops** | Direct to target pod | Through kube-proxy or LB |
| **Typical use** | Older VM / Spring Cloud setups | Modern Kubernetes clusters |`,
    codeSnippet: `// On Kubernetes, prefer built-in server-side discovery (CoreDNS + Service)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Foundation'],
  }),
  q({
    questionId: 'MS-DISC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Instances either send periodic heartbeats or get actively probed.',
    mentalModel:
      'Health checks keep dead instances out of traffic using either push heartbeats (like Eureka expecting pings every 30s) or active pull probes (like Kubernetes calling /actuator/health/readiness).',
    question: 'How does **health checking** work in Service Discovery?',
    answerMarkdown: `Discovery systems avoid routing requests to broken pods in two ways:
- **Push (heartbeats):** Each instance periodically reports that it is alive. Eureka expects a heartbeat every 30 seconds and evicts instances after 90 seconds of silence.
- **Pull (active probes):** The platform actively calls an endpoint like \`/actuator/health/readiness\`. Kubernetes and Consul pull failing pods out of service endpoints quickly.`,
    codeSnippet: `readinessProbe:
  httpGet:
    path: /actuator/health/readiness
    port: 8080
  periodSeconds: 5
  failureThreshold: 2`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery', 'Foundation'],
  }),
  q({
    questionId: 'MS-DISC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'One is the live directory database; the other is the overall lookup process.',
    mentalModel:
      'A service registry is the directory storing live service addresses and health state (such as Eureka, Consul, or etcd). Service discovery is the broader process of registering, health-checking, looking up, and routing to healthy instances.',
    question: 'What is the difference between **Service Discovery** and a **Service Registry**?',
    answerMarkdown: `The **service registry** is the actual data store mapping service names to live instance addresses and metadata (for example, Eureka, Consul, or Kubernetes \`etcd\`).

**Service discovery** is the complete workflow built around it: registering instances, checking their health, looking up healthy addresses, and routing requests to them.`,
    codeSnippet: `Registry:  "payment-service -> [10.0.1.2:8080, 10.0.1.9:8080]"
Discovery: register + health-check + lookup + route`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Foundation'],
  }),
  q({
    questionId: 'MS-DISC-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'It provides CoreDNS and Service objects out of the box.',
    mentalModel:
      'Kubernetes provides built-in server-side service discovery through CoreDNS, Services, and readiness probes, making Eureka unnecessary inside a K8s cluster.',
    question: 'Which platform gives you **built-in Server-Side Service Discovery** via CoreDNS so you typically do NOT need Netflix Eureka?',
    options: [
      { id: 'A', text: 'Standalone JAR files on bare metal' },
      { id: 'B', text: 'Kubernetes' },
      { id: 'C', text: 'Apache Kafka' },
      { id: 'D', text: 'PostgreSQL' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — Kubernetes.**

When you define a Kubernetes \`Service\`, CoreDNS automatically resolves its name to healthy pod endpoints backed by readiness probes. Running Eureka on top of Kubernetes duplicates what the platform already provides.`,
    codeSnippet: `// Inside Kubernetes, call: http://payment-service:8080/payments`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'MCQ'],
  }),
  q({
    questionId: 'MS-DISC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Does the app talk to the registry directly, or does the orchestrator handle it?',
    mentalModel:
      'With self-registration, each app uses a client library to register and send heartbeats itself (like Eureka). With third-party registration, the orchestrator (like Kubernetes) registers and removes pods automatically.',
    question: 'What is **Self-Registration** vs **Third-Party Registration**?',
    answerMarkdown: `In **self-registration** (used by Eureka), the application itself contains a discovery client library that registers on startup, renews heartbeats, and deregisters on shutdown. The downside is that every programming language needs a client library.

In **third-party registration** (used by Kubernetes and AWS ECS), the platform orchestrator watches container lifecycle and readiness checks and updates endpoints automatically—keeping discovery code completely out of your services.`,
    codeSnippet: `Self-registration:        App -> registers with Eureka SDK
Third-party registration: Kubernetes -> updates Endpoints automatically`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Eureka clients keep a local copy of instance addresses in memory.',
    mentalModel:
      'If Eureka goes temporarily down, existing services keep calling each other using their cached instance lists. Only newly started or scaled instances cannot be discovered until Eureka recovers.',
    question: 'What happens if the **Service Registry (Eureka)** goes temporarily down?',
    answerMarkdown: `With client-side discovery like Eureka, each caller maintains a **local cache** of healthy instance addresses in memory.

So if Eureka restarts or becomes briefly unreachable, already-running services continue talking to known instances normally. The impact is limited to **newly launched or restarted instances**, which cannot be registered or discovered until Eureka recovers. Production setups still run multiple Eureka peers across zones for high availability.`,
    codeSnippet: `// Local cache keeps existing traffic working during brief registry outages`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'If heartbeats drop across the cluster, assume a network glitch rather than mass crashes.',
    mentalModel:
      'When Eureka stops receiving heartbeats from more than 15% of instances, self-preservation pauses eviction so a temporary network partition does not wipe healthy entries from the registry.',
    question: 'What is **Eureka Self-Preservation Mode**?',
    answerMarkdown: `When Eureka suddenly receives fewer than **85%** of expected heartbeats, it treats the drop as a likely **network partition** rather than assuming many pods crashed simultaneously.

In **self-preservation mode**, Eureka stops evicting existing instances so callers can still reach healthy services once the network stabilizes. Keep it enabled in production; you can turn it off in local dev so stopped laptop services disappear faster.`,
    codeSnippet: `eureka:
  server:
    enable-self-preservation: true # keep true in production`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Eureka favors availability (AP); Consul and etcd favor strong consistency (CP).',
    mentalModel:
      'Eureka is AP, continuing to serve potentially stale instance lists during network splits. Consul and etcd are CP using Raft consensus, prioritizing consistent cluster state over minority-side writes.',
    question: 'How does **CAP Theorem** compare **Eureka (AP)** vs **Consul / etcd (CP)**?',
    answerMarkdown: `During a network partition, registries make different trade-offs:

| Registry | CAP Choice | Behavior During Network Split |
|---|---|---|
| **Eureka** | **AP** | Both sides continue serving lookups, even if entries are briefly stale |
| **Consul / etcd** | **CP** | Uses Raft quorum; minority side rejects writes to avoid conflicting state |

For service lookup, slightly stale data is often acceptable because callers can still retry another healthy IP. For cluster state and locks (like Kubernetes \`etcd\`), strong consistency matters more.`,
    codeSnippet: `Eureka -> AP (availability first) | Consul / etcd -> CP (consistency first)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'The JVM may keep reusing an old resolved IP after cloud scaling replaces it.',
    mentalModel:
      'Java caches DNS results according to networkaddress.cache.ttl (default 30s on modern JVMs, or forever if a SecurityManager is active). Lowering TTL keeps services from calling terminated cloud or load-balancer IPs.',
    question: 'What is the **DNS Caching Pitfall** in Java microservices (especially on Kubernetes / AWS)?',
    answerMarkdown: `When cloud load balancers or Kubernetes rotate pod IPs, DNS updates quickly—but the JVM caches resolved addresses for \`networkaddress.cache.ttl\` seconds (30s by default on modern JVMs, and historically forever under a SecurityManager).

Setting a short TTL such as 5–10 seconds ensures Java services re-resolve DNS promptly and stop sending traffic to dead IPs.`,
    codeSnippet: `java -Dnetworkaddress.cache.ttl=10 -jar order-service.jar`,
    codeLang: 'bash',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Stop receiving new traffic before closing the server and finishing in-flight calls.',
    mentalModel:
      'Graceful shutdown removes the pod from service endpoints, waits briefly for load balancers to stop routing new requests, drains in-flight requests cleanly, and only then exits.',
    question: 'How does **Graceful Shutdown** interact with Service Discovery?',
    answerMarkdown: `If a pod terminates immediately on \`SIGTERM\`, load balancers and callers still holding its IP send requests into a closed port and return 502 errors.

A clean shutdown sequence is:
1. Mark the pod unready / deregister it from discovery.
2. Wait briefly (for example, Kubernetes \`preStop: sleep 10\`) so load balancers stop sending new traffic.
3. Finish in-flight requests (\`server.shutdown=graceful\`), then exit.`,
    codeSnippet: `server:
  shutdown: graceful
spring:
  lifecycle:
    timeout-per-shutdown-phase: 20s`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Prefer calling instances inside the same Availability Zone first.',
    mentalModel:
      'Zone-aware routing prefers healthy instances in the caller’s own Availability Zone before falling back to other zones, cutting latency and cross-AZ cloud data transfer costs.',
    question: 'What is **Zone-Aware / Topology-Aware Routing** in Service Discovery?',
    answerMarkdown: `Calling a pod in the **same Availability Zone** is faster (sub-millisecond) and typically free of cloud cross-AZ transfer charges. Crossing zones adds latency and per-GB network billing in both directions.

Zone-aware routing sends requests to healthy instances in the caller's own zone first, and only falls back to other zones if the local zone has no healthy capacity.`,
    codeSnippet: `Order Pod (AZ-a) -> prefers Payment Pod (AZ-a)
                 -> falls back to AZ-b only if AZ-a is unhealthy`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Add @LoadBalanced so Spring translates logical names via Service Discovery.',
    mentalModel:
      'Annotating WebClient.Builder or RestClient.Builder with @LoadBalanced attaches Spring Cloud LoadBalancer, resolving logical names like http://payment-service through Service Discovery.',
    question: 'How do you use **Spring Cloud LoadBalancer** with `@LoadBalanced WebClient`?',
    answerMarkdown: `Without \`@LoadBalanced\`, \`WebClient\` treats \`payment-service\` as a plain DNS hostname and fails outside Kubernetes. Adding \`@LoadBalanced\` wires in an interceptor that queries Service Discovery, picks a healthy instance (Round Robin by default), and rewrites the request to the real host and port.`,
    codeSnippet: `@Bean
@LoadBalanced
WebClient.Builder loadBalancedWebClient() {
    return WebClient.builder();
}

webClientBuilder.build().get().uri("http://payment-service/api/health");`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'It skips the virtual IP and returns every pod IP directly via DNS.',
    mentalModel:
      'A Kubernetes Headless Service (clusterIP: None) returns all healthy pod IPs in DNS rather than a single virtual IP, which is required for gRPC client-side load balancing and stateful clusters like Kafka or Cassandra.',
    question: 'What is a **Kubernetes Headless Service** (`clusterIP: None`), and when is it used?',
    answerMarkdown: `A normal Kubernetes \`Service\` returns one virtual IP (\`ClusterIP\`). A **headless service** (\`clusterIP: None\`) skips the virtual IP and makes DNS return every individual ready pod IP directly.

This is essential when clients need to talk to specific nodes or manage their own connections—such as **gRPC** client-side load balancing across HTTP/2 connections, **Kafka brokers**, or **Cassandra/Redis** clusters.`,
    codeSnippet: `apiVersion: v1
kind: Service
metadata:
  name: grpc-orders
spec:
  clusterIP: None
  ports:
    - port: 9090`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Add up the heartbeat, eviction, server cache, and client cache intervals.',
    mentalModel:
      'Because Eureka uses a 90s eviction timeout alongside 30s server and client cache refreshes, a crashed pod can stay in caller caches for roughly 1–2 minutes—so always pair discovery with short timeouts and retries.',
    question: 'What is the **propagation delay** problem in Eureka?',
    answerMarkdown: `Eureka relies on multiple periodic timers: instances heartbeat every 30s, eviction waits 90s by default, the server read-only cache refreshes every 30s, and clients refresh their local cache every 30s.

Because those delays stack up, callers can continue trying a crashed pod for up to **1–2 minutes**. Always combine Eureka with short HTTP timeouts and retries on transient connection errors.`,
    codeSnippet: `// Heartbeat (30s) -> Eviction (90s) -> Server cache (30s) -> Client cache (30s)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-016',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Walk through register -> heartbeat -> fetch registry -> load-balanced call -> deregister.',
    mentalModel:
      'On startup a service registers its IP/port with Eureka, sends heartbeats every 30s, caches the registry locally to resolve logical names, and sends a DELETE deregister signal on graceful shutdown.',
    question: 'How does a microservice **register with Eureka and discover other services** (step-by-step lifecycle)?',
    answerMarkdown: `With Spring Cloud Eureka, the end-to-end flow has five steps:
1. **Register:** On startup, \`payment-service\` sends its IP, port, and health URL to Eureka Server.
2. **Heartbeat:** Every **30 seconds**, the instance renews its lease to prove it is alive.
3. **Fetch & Cache:** \`order-service\` fetches the registry list and caches it locally (refreshed every 30s).
4. **Call:** A \`@LoadBalanced\` client resolves \`http://payment-service/pay\` from its local cache and picks a healthy instance.
5. **Deregister:** On graceful shutdown, the instance unregisters itself; if it crashes hard, Eureka evicts it after the lease expires (default 90s).`,
    codeSnippet: `// 1. payment-service -> POST /eureka/apps/PAYMENT-SERVICE (register)
// 2. payment-service -> PUT  heartbeat every 30s
// 3. order-service   -> GET  /eureka/apps (cached locally, refreshed every 30s)
// 4. order-service   -> calls http://payment-service/pay`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Spring Cloud'],
  }),
  q({
    questionId: 'MS-DISC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Liveness restarts the pod; readiness only removes it from traffic.',
    mentalModel:
      'Liveness probes check whether the process itself is stuck and restart the pod on failure. Readiness probes check whether the pod can serve traffic and remove it from Service endpoints without restarting it.',
    question: 'What is **Readiness Probe** vs **Liveness Probe** in Kubernetes Service Discovery?',
    answerMarkdown: `The two probes serve very different actions:
- **Liveness probe:** Answers *"Is the JVM deadlocked or broken?"* Failure triggers a **container restart**.
- **Readiness probe:** Answers *"Is this pod ready to handle traffic right now?"* Failure temporarily **removes the pod from Service endpoints** without restarting it.

Never put external API checks (like Stripe) inside a liveness probe—if the third party goes down, Kubernetes will restart all of your healthy pods repeatedly.`,
    codeSnippet: `// Liveness  -> local JVM health only
// Readiness -> warmed up & able to serve requests`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: '@LoadBalanced intercepts logical service names and resolves live healthy instances automatically.',
    mentalModel:
      'Without @LoadBalanced, Spring treats the hostname as raw DNS and fails on logical names like order-service; with @LoadBalanced, Spring Cloud LoadBalancer resolves live instances from discovery and spreads requests across them.',
    question: 'What is the difference between calling a service with **`@LoadBalanced WebClient`/`RestTemplate`** vs a **hardcoded URL**?',
    answerMarkdown: `A hardcoded URL like \`http://10.0.1.25:8081/orders\` breaks the moment that host restarts, scales out, or changes IP—and always hits only one instance.

Adding **\`@LoadBalanced\`** attaches Spring Cloud LoadBalancer as an interceptor/filter. It treats \`order-service\` as a logical name, looks up all healthy instances from service discovery, and balances requests across them (e.g., round-robin).`,
    codeSnippet: `@Bean
@LoadBalanced
public WebClient.Builder loadBalancedWebClientBuilder() {
    return WebClient.builder();
}
// Resolves "order-service" via discovery + load balances across instances
webClient.get().uri("http://order-service/orders/1");`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery', 'Spring Cloud'],
  }),
  q({
    questionId: 'MS-DISC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Defaults are 30s heartbeat interval and 90s eviction timeout—unless self-preservation kicks in.',
    mentalModel:
      'Eureka expects a heartbeat every 30s; if none arrives for 90s, the instance is evicted—unless Eureka enters self-preservation mode during a widespread heartbeat drop.',
    question: 'What happens in Eureka when a service instance **stops sending heartbeats** (lease renewal vs eviction)?',
    answerMarkdown: `By default, every Eureka client renews its lease every **30 seconds**, and Eureka expects to hear from it within **90 seconds** (\`lease-expiration-duration-in-seconds\`).

If an instance crashes silently without deregistering:
1. Eureka runs its eviction task (every 60s by default) and removes expired leases.
2. **Exception:** If too many instances drop heartbeats at once (below 85%), Eureka assumes a network partition and enables **self-preservation mode**—pausing eviction so healthy instances aren't accidentally purged.`,
    codeSnippet: `eureka:
  instance:
    lease-renewal-interval-in-seconds: 30
    lease-expiration-duration-in-seconds: 90`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery', 'Eureka'],
  }),
  q({
    questionId: 'MS-DISC-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Eureka chooses availability over evicting healthy services during network blips.',
    mentalModel:
      'Self-preservation stops evicting instances when heartbeats drop suddenly, protecting the registry from wiping healthy entries during temporary network partitions.',
    question: 'In Eureka, what does **Self-Preservation Mode** do when heartbeats drop suddenly across the cluster?',
    options: [
      { id: 'A', text: 'Deletes all registered instances immediately' },
      { id: 'B', text: 'Stops evicting instances to survive temporary network partitions' },
      { id: 'C', text: 'Shuts down the Eureka server' },
      { id: 'D', text: 'Restarts all microservice pods' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B.**

A sudden cluster-wide drop in heartbeats is more likely a network issue than every pod crashing at once. Freezing evictions keeps existing healthy routes available until heartbeats recover.`,
    codeSnippet: `// Keeps serving existing entries until heartbeat rate recovers above 85%`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'MCQ'],
  }),
  q({
    questionId: 'MS-DISC-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Give kube-proxy and load balancers time to drop the pod before Tomcat stops.',
    mentalModel:
      'Those 502s happen because the pod shuts down immediately while load balancers still route traffic to it for a few seconds. Pair graceful shutdown with a preStop sleep hook.',
    question: 'Scenario: During every Kubernetes rolling deployment, users see a burst of **502 Bad Gateway** errors for ~5 seconds. How do you fix it?',
    answerMarkdown: `Kubernetes sends \`SIGTERM\` to the pod at the same time it begins removing the pod IP from \`kube-proxy\` and load balancers. If Spring Boot closes its port immediately, requests still routed for the next few seconds hit a closed socket and return **502**.

Add a \`preStop: sleep 10\` hook so the pod stays open while routing tables update, and enable \`server.shutdown=graceful\` so in-flight requests finish cleanly before exit.`,
    codeSnippet: `lifecycle:
  preStop:
    exec:
      command: ["sh", "-c", "sleep 10"]`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-022',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'L4 ClusterIP balances TCP connections, and gRPC sends all calls over one HTTP/2 connection.',
    mentalModel:
      'ClusterIP only balances once per TCP connection, pinning all multiplexed gRPC requests to a single pod. Switch to a Headless Service with gRPC client-side round_robin or an L7 proxy like Envoy/Linkerd.',
    question: 'Scenario: You deployed a **gRPC** service behind a normal Kubernetes `ClusterIP` Service, and 100% of traffic hits **ONLY 1 out of 5 pods**! Why?',
    answerMarkdown: `gRPC multiplexes all requests over a single long-lived **HTTP/2 TCP connection**. A standard Kubernetes \`ClusterIP\` operates at Layer 4 and picks a backend pod once when the TCP connection opens—so every RPC stays pinned to Pod #1.

Fix this by either using a **Headless Service** (\`clusterIP: None\`) with gRPC's client-side \`round_robin\` policy, or putting an **L7 proxy** (Envoy, Linkerd, or Istio) in front to balance individual RPC streams.`,
    codeSnippet: `ManagedChannel ch = ManagedChannelBuilder.forTarget("dns:///pricing-headless:9090")
    .defaultLoadBalancingPolicy("round_robin")
    .build();`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Default Eureka lease expiration is 90 seconds, plus self-preservation in dev.',
    mentalModel:
      'Stopped dev instances stay listed because Eureka waits 90s for lease expiration and may enable self-preservation. Shorten lease timers and disable self-preservation only in the local dev profile.',
    question: 'Scenario: You stopped a local instance of `OrderService` during development, and Eureka still shows it `UP` for 90 seconds, causing requests to fail. Why?',
    answerMarkdown: `By default, Eureka waits **90 seconds** without a heartbeat before evicting an instance, and self-preservation holds entries when a high share of registered services vanish (which happens easily with 1–2 local apps).

In your **local dev profile only**, shorten the renewal/expiration intervals and turn off self-preservation.`,
    codeSnippet: `eureka:
  instance:
    lease-renewal-interval-in-seconds: 5
    lease-expiration-duration-in-seconds: 15
  server:
    enable-self-preservation: false # local dev only`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Reduce the JVM DNS cache TTL.',
    mentalModel:
      'The JVM is caching the old ALB IP too long. Lower networkaddress.cache.ttl to 5–10 seconds so Java re-resolves rotated cloud load-balancer IPs quickly.',
    question: 'Scenario: Your Java service is running on AWS with an ALB whose IP changes, and after an AWS scaling event your service keeps hitting the **old IP** for minutes. Why?',
    answerMarkdown: `AWS rotates ALB node IPs as it scales, and the JVM continues reusing the cached old IP until \`networkaddress.cache.ttl\` expires (or forever if misconfigured). Launch the JVM with a low TTL such as **10 seconds** so it picks up new IPs promptly.`,
    codeSnippet: `java -Dnetworkaddress.cache.ttl=10 -jar app.jar`,
    codeLang: 'bash',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Gate incoming traffic behind a readiness probe.',
    mentalModel:
      'Enable Spring Boot’s readiness probe (/actuator/health/readiness) and startupProbe so Kubernetes waits until caches and connection pools are ready before routing live requests.',
    question: 'Scenario: A Spring Boot microservice starts in Kubernetes and receives traffic **before** its caches and DB pool are warmed up — throwing 500s for the first 10 seconds! Fix?',
    answerMarkdown: `Without a \`readinessProbe\`, Kubernetes routes traffic to the pod as soon as it starts listening on its port. Enable Kubernetes health probes in Spring Boot and configure \`readinessProbe\` (plus \`startupProbe\` if startup is slow) so traffic arrives only after initialization completes.`,
    codeSnippet: `management:
  endpoint:
    health:
      probes:
        enabled: true`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-026',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Prefer calling pods in the same Availability Zone first.',
    mentalModel:
      'Enable topology-aware or zone-aware routing so pods call peers in the same Availability Zone first, cutting both network latency and cross-AZ data transfer bills.',
    question: 'Scenario: Your cloud bill shows huge **cross-AZ data transfer charges** between `OrderService` and `CatalogService`. How can Service Discovery slash that cost?',
    answerMarkdown: `Cloud providers charge for traffic crossing between Availability Zones in both directions. Enable **Kubernetes Topology Aware Hints** (or Eureka \`prefer-same-zone-eureka: true\`) so services stay within the same AZ whenever healthy capacity exists locally, falling back to another AZ only during an outage.`,
    codeSnippet: `eureka:
  client:
    prefer-same-zone-eureka: true`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Never include external third-party calls in a Kubernetes livenessProbe.',
    mentalModel:
      'The livenessProbe checked the external payment provider, so when that vendor went down Kubernetes restarted every healthy Payment pod in a loop. Keep liveness strictly limited to local JVM health.',
    question: 'Scenario: A third-party payment provider goes down, and suddenly **Kubernetes restarts ALL 10 of your Payment pods endlessly**! What probe mistake caused this?',
    answerMarkdown: `The \`livenessProbe\` likely checks the external payment provider. Whenever that provider goes down, every pod fails liveness and Kubernetes kills and restarts all of them—even though the pods themselves are healthy.

Restrict \`livenessProbe\` strictly to **local process health**, and handle external vendor outages with timeouts and a **Circuit Breaker**.`,
    codeSnippet: `// livenessProbe  -> "Is my JVM alive?"
// CircuitBreaker -> "Is the external vendor reachable?"`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Existing callers keep using their cached instance lists.',
    mentalModel:
      'Existing traffic keeps flowing using each client’s local cached registry. Only newly launched or restarted pods cannot be discovered until Eureka recovers.',
    question: 'Scenario: Your Eureka Server pod crashes for 3 minutes during a maintenance window. Do live users calling `OrderService -> PaymentService` experience an outage?',
    answerMarkdown: `No, already-running instances continue talking normally because Eureka clients cache healthy instance lists locally in memory. Only new deployments or newly scaled instances fail to register or appear until Eureka comes back. Still, always run 2–3 Eureka peers across zones in production.`,
    codeSnippet: `// Existing calls use cached IPs; HA cluster protects scaling & deploys`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Kubernetes already includes DNS-based service discovery natively.',
    mentalModel:
      'Remove Eureka once fully on Kubernetes. CoreDNS, Services, and readiness probes already handle discovery and load balancing cleanly across every language without extra infrastructure.',
    question: 'Scenario: You\'re migrating from EC2 + Eureka to **Kubernetes (EKS)**. Should you still run Eureka inside Kubernetes?',
    answerMarkdown: `No—remove Eureka once the migration completes. Kubernetes already provides service discovery, DNS, health probes, and basic load balancing natively for any programming language. Keeping Eureka on top adds redundant memory usage, cache lag, and operational overhead.`,
    codeSnippet: `// Use native Kubernetes DNS directly: http://payment-service:8080`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Spring needs @LoadBalanced to resolve logical service names through discovery.',
    mentalModel:
      'Missing @LoadBalanced causes WebClient to pass order-service straight to OS DNS, throwing UnknownHostException. Add @LoadBalanced so Spring Cloud LoadBalancer resolves it via Service Discovery.',
    question: 'Scenario: You call `webClient.get().uri("http://order-service/orders")` in Spring Boot, and it fails with `UnknownHostException: order-service` outside K8s. Why?',
    answerMarkdown: `Without \`@LoadBalanced\` on the \`WebClient.Builder\` bean, Spring does not attach the discovery interceptor. It sends \`order-service\` straight to OS DNS, which cannot find it. Add \`@LoadBalanced\` so logical names resolve through Eureka or Consul.`,
    codeSnippet: `@Bean
@LoadBalanced
WebClient.Builder webClientBuilder() {
    return WebClient.builder();
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
];
