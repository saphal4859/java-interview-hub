import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-DISC-30';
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
    question: 'What is **Service Discovery**, and why can\'t microservices hardcode IP addresses?',
    answerMarkdown: `### Dynamic Phonebook for Cloud Pods!

In Kubernetes/AWS/Docker, pods constantly crash, restart, and auto-scale — getting **brand-new IP addresses every single time**!

Hardcoding \`http://10.0.1.42:8080\` breaks instantly!
**Service Discovery** lets services look up each other by **logical name** (e.g., \`http://payment-service\`) and always get **currently healthy IP addresses**!`,
    codeSnippet: `// ❌ Hardcoded IP (breaks the second a pod restarts!)
webClient.get().uri("http://10.0.1.42:8080/payments");

// ✅ Logical name resolved dynamically via Service Discovery:
webClient.get().uri("http://payment-service/payments");`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery', 'Foundation'],
  }),
  q({
    questionId: 'MS-DISC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the two types of Service Discovery: **Client-Side** vs **Server-Side**?',
    answerMarkdown: `### Who Picks the Instance IP?

\`\`\`text
CLIENT-SIDE DISCOVERY (e.g., Eureka + Spring Cloud LoadBalancer)
  OrderService --(1. Ask "where is payment?")--> [Eureka Registry]
  OrderService --(2. Picks IP & calls directly)--> [Payment Pod 2]

SERVER-SIDE DISCOVERY (e.g., Kubernetes Service / AWS ALB)
  OrderService --(calls "http://payment-service")--> [K8s Service / LB]
                                                         --> [Payment Pod 2]
\`\`\`
- **Client-Side**: Caller queries registry, caches list locally, picks instance itself.
- **Server-Side**: Caller hits a fixed DNS/LB; the **platform** (Kubernetes / AWS) routes to a healthy pod!`,
    codeSnippet: `// Modern K8s apps almost always use Server-Side Discovery (built-in CoreDNS + Service)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Foundation'],
  }),
  q({
    questionId: 'MS-DISC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How does **health checking** work in Service Discovery?',
    answerMarkdown: `### Only Route to Healthy Pods!

- **Push (Heartbeat)**: Instances ping the registry every X seconds (e.g., **Eureka** defaults to 30s heartbeat; evicted if missing for 90s).
- **Pull (Active Probe)**: Registry/platform actively calls \`GET /actuator/health/readiness\` (e.g., **Kubernetes readinessProbe** & **Consul**)!`,
    codeSnippet: `// Kubernetes removes an unhealthy pod from Service endpoints automatically:
readinessProbe:
  httpGet:
    path: /actuator/health/readiness
    port: 8080
  periodSeconds: 5`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery', 'Foundation'],
  }),
  q({
    questionId: 'MS-DISC-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What is the difference between **Service Discovery** and a **Service Registry**?',
    answerMarkdown: `### Database vs Lookup Mechanism

- **Service Registry**: The actual **directory/database** storing \`serviceName -> [ip1:port, ip2:port]\` (e.g., **Eureka**, **Consul**, **etcd**).
- **Service Discovery**: The **whole mechanism/process** of registering, health-checking, discovering, and routing to healthy service instances!`,
    codeSnippet: `Registry = the phonebook | Discovery = registering, checking, and looking up numbers`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Foundation'],
  }),
  q({
    questionId: 'MS-DISC-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Which platform gives you **built-in Server-Side Service Discovery** via CoreDNS so you typically do NOT need Netflix Eureka?',
    options: [
      { id: 'A', text: 'Standalone JAR files on bare metal' },
      { id: 'B', text: 'Kubernetes' },
      { id: 'C', text: 'Apache Kafka' },
      { id: 'D', text: 'PostgreSQL' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Kubernetes CoreDNS + \`Service\`

In Kubernetes, creating a \`Service\` named \`payment-service\` automatically gives every pod DNS discovery (\`http://payment-service:8080\`), health probes, and load balancing — making Eureka redundant on K8s!`,
    codeSnippet: `// Inside K8s, just call http://payment-service:8080 (no Eureka needed!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'MCQ'],
  }),
  q({
    questionId: 'MS-DISC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Self-Registration** vs **Third-Party Registration**?',
    answerMarkdown: `### Who Registers the Pod?

- **Self-Registration** (Eureka): Each Spring Boot app registers itself on startup and sends heartbeats.
- **Third-Party Registration** (Kubernetes / ECS): The **orchestrator** (K8s) automatically registers/deregisters pods when they pass readiness probes — zero discovery SDK needed inside your app code!`,
    codeSnippet: `Self-reg: app has @EnableDiscoveryClient (Eureka)
3rd-party: Kubernetes automatically updates Endpoints when pod becomes Ready!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if the **Service Registry (Eureka)** goes temporarily down?',
    answerMarkdown: `### Local Client Cache Keeps Traffic Flowing!

In client-side discovery (Eureka), every client **caches the registry list locally** in memory!
- ✅ Existing healthy services keep calling each other seamlessly!
- ⚠️ Only **brand-new** or restarted instances won't be discovered until Eureka recovers.`,
    codeSnippet: `// Always run Eureka in a 3-node peer-replicated cluster across AZs for HA!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Eureka Self-Preservation Mode**?',
    answerMarkdown: `### Protecting Against Network Glitches (AP over CP!)

If Eureka suddenly stops receiving heartbeats from **> 15%** of instances, it assumes a **temporary network partition** — NOT that all pods died! So it **refuses to evict** instances until heartbeats resume.

- 🟢 Great in production (avoids accidentally emptying the registry!).
- 🟡 Annoying in local dev (set \`enable-self-preservation: false\` in dev only!).`,
    codeSnippet: `eureka:
  server:
    enable-self-preservation: false # DEV only! Keep true in prod!`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **CAP Theorem** compare **Eureka (AP)** vs **Consul / etcd (CP)**?',
    answerMarkdown: `### Availability vs Strong Consistency

- **Eureka (AP — Available)**: Prefers returning **slightly stale** instance lists over refusing lookups during a network split!
- **Consul / etcd / ZooKeeper (CP — Consistent)**: Uses Raft consensus — strongly consistent, **never** returns stale data, **but** rejects writes if quorum is lost!`,
    codeSnippet: `Eureka -> AP (keep serving lookups!) | Consul / etcd -> CP (strictly consistent!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **DNS Caching Pitfall** in Java microservices (especially on Kubernetes / AWS)?',
    answerMarkdown: `### Old JVM DNS Cache = Dead Pod Errors!

Historically, the JVM cached DNS lookups **forever** (or very long) under a SecurityManager — so when a pod died and DNS updated, Java kept calling the **old dead IP**! Modern JVMs default to **30 seconds**, and you can tune \`networkaddress.cache.ttl\`.`,
    codeSnippet: `// In Kubernetes / cloud: set DNS TTL low (e.g., 5-30 seconds)
Security.setProperty("networkaddress.cache.ttl", "10");`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **Graceful Shutdown** interact with Service Discovery?',
    answerMarkdown: `### Deregister **Before** Stopping!

If a pod immediately kills Tomcat on \`SIGTERM\`, in-flight requests and clients with cached IPs get **502 / Connection Refused**!
1. Mark readiness probe **DOWN** / deregister from registry.
2. Wait briefly (e.g., \`preStop: sleep 10\`) so load balancers stop sending new traffic.
3. Finish in-flight requests (\`server.shutdown=graceful\`), then exit!`,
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
    question: 'What is **Zone-Aware / Topology-Aware Routing** in Service Discovery?',
    answerMarkdown: `### Stay in the Same Availability Zone!

Calling a pod in **AZ-1** from **AZ-1** takes **0.5ms and costs \$0**! Crossing from AZ-1 to AZ-2 adds latency AND AWS cross-AZ data transfer fees! Zone-aware discovery prefers healthy instances in the **same zone** first.`,
    codeSnippet: `Order Pod (AZ-1) --(prefers)--> Payment Pod (AZ-1)  [0.5ms, $0!]
// Falls back to AZ-2 only if AZ-1 has no healthy Payment pods!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you use **Spring Cloud LoadBalancer** with `@LoadBalanced WebClient`?',
    answerMarkdown: `### Resolving \`lb://\` / Logical Service Names

Annotate your \`WebClient.Builder\` bean with **\`@LoadBalanced\`** — Spring intercepts logical hostnames like \`http://payment-service/pay\` and resolves them via your active Service Discovery!`,
    codeSnippet: `@Bean
@LoadBalanced
WebClient.Builder loadBalancedWebClient() {
    return WebClient.builder();
}

// Now calls logical service name instead of IP:
webClientBuilder.build().get().uri("http://payment-service/api/v1/health");`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is a **Kubernetes Headless Service** (`clusterIP: None`), and when is it used?',
    answerMarkdown: `### Direct Pod IPs for Stateful Apps & gRPC!

A normal K8s \`Service\` returns **one virtual IP (ClusterIP)**. A **Headless Service** returns the **list of all actual pod IPs** directly via DNS — essential for **gRPC client-side load balancing**, **Kafka brokers**, and **Cassandra/Redis clusters**!`,
    codeSnippet: `apiVersion: v1
kind: Service
metadata:
  name: grpc-orders
spec:
  clusterIP: None  # DNS returns ALL pod IPs directly!`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the **propagation delay** problem in Eureka?',
    answerMarkdown: `### Up to ~2 Minutes to Notice a Crash!

With Eureka's defaults (30s heartbeat + 30s server cache + 30s client cache), a crashed pod can stay in a client's cache for **~90–120 seconds**! Always pair discovery with **short timeouts + retries + health checks**!`,
    codeSnippet: `// Reduce lag with shorter intervals OR use K8s readiness probes + retries!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **AWS Cloud Map** / **Consul** compared to **Eureka**?',
    answerMarkdown: `### Multi-Language & Beyond Just HTTP

- **Eureka**: Java/Spring-focused, simple, AP.
- **Consul**: Language-agnostic (Go, Python, Node, Java), built-in KV config store, health checks, service mesh (**Consul Connect**), CP.
- **AWS Cloud Map**: Managed AWS service discovery for ECS/EKS/EC2.`,
    codeSnippet: `// Polyglot non-K8s org -> Consul | AWS ECS -> Cloud Map | K8s -> CoreDNS!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Readiness Probe** vs **Liveness Probe** in Kubernetes Service Discovery?',
    answerMarkdown: `### Remove From Traffic vs Restart Container!

- **Liveness Probe**: *"Is the JVM deadlocked/broken?"* Failure -> **RESTART pod**.
- **Readiness Probe**: *"Is the pod ready to accept traffic (DB warmed up, cache ready)?"* Failure -> **remove from Service Discovery endpoints** (do NOT restart!).`,
    codeSnippet: `// Never put external dependency checks (e.g., Stripe down) inside Liveness Probe!
// Doing so causes Kubernetes to endlessly restart ALL your healthy pods!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **Service Discovery** interact with **zero-trust / Service Mesh (Istio)**?',
    answerMarkdown: `### Sidecar Handles Discovery, LB, Retries & mTLS

With Istio/Envoy, an injected sidecar proxy sits right next to every pod, automatically discovering endpoints via K8s, encrypting with mTLS, and load-balancing — keeping your Java code 100% clean!`,
    codeSnippet: `[Order App] -> [Envoy Sidecar] ===(mTLS)===> [Envoy Sidecar] -> [Payment App]`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Can you have **multiple environments** (dev, staging, prod) share the same Service Registry?',
    answerMarkdown: `### Never Mix Prod & Dev Registries!

If a dev laptop accidentally registers into the prod Eureka/Consul, real customers get routed to someone's laptop! Always isolate registries per environment (or strict K8s namespaces/VPCs).`,
    codeSnippet: `// Separate clusters/VPCs/namespaces for dev, staging, and production!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'In Eureka, what does **Self-Preservation Mode** do when heartbeats drop suddenly across the cluster?',
    options: [
      { id: 'A', text: 'Deletes all registered instances immediately' },
      { id: 'B', text: 'Stops evicting instances to survive temporary network partitions' },
      { id: 'C', text: 'Shuts down the Eureka server' },
      { id: 'D', text: 'Restarts all microservice pods' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Availability First (AP)

Eureka assumes a network blip rather than every pod dying at once, preserving existing registry entries until heartbeats recover!`,
    codeSnippet: `// Self-preservation keeps serving cached routes during network partitions.`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'MCQ'],
  }),
  q({
    questionId: 'MS-DISC-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: During every Kubernetes rolling deployment, users see a burst of **502 Bad Gateway** errors for ~5 seconds. How do you fix it?',
    answerMarkdown: `### Pod Shut Down Before LB Stopped Sending Traffic!

Add a **\`preStop: sleep 10\`** lifecycle hook + **\`server.shutdown=graceful\`** so Kubernetes removes the pod from Service Discovery endpoints **before** Tomcat stops accepting connections!`,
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
    question: 'Scenario: You deployed a **gRPC** service behind a normal Kubernetes `ClusterIP` Service, and 100% of traffic hits **ONLY 1 out of 5 pods**! Why?',
    answerMarkdown: `### HTTP/2 Persistent Connection Trap!

gRPC runs over **long-lived HTTP/2 TCP connections**. A L4 \`ClusterIP\` balances **once per TCP connection** — so all RPCs stick to that 1 pod forever!

### Fix
Use a **Headless Service (\`clusterIP: None\`)** with **gRPC client-side round-robin**, OR put an **L7 proxy (Envoy/Linkerd/Istio)** in front!`,
    codeSnippet: `// L4 ClusterIP balances CONNECTIONS (bad for HTTP/2 gRPC)
// L7 Envoy / Headless + client LB balances INDIVIDUAL REQUESTS (good!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You stopped a local instance of `OrderService` during development, and Eureka still shows it `UP` for 90 seconds, causing requests to fail. Why?',
    answerMarkdown: `### Eureka Self-Preservation + Lease Expiration

In dev, Eureka defaults to 90s lease expiration + self-preservation mode keeps dead instances listed! For local dev only, shorten lease expiration or set \`enable-self-preservation: false\`.`,
    codeSnippet: `eureka:
  instance:
    lease-renewal-interval-in-seconds: 5
    lease-expiration-duration-in-seconds: 15`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Java service is running on AWS with an ALB whose IP changes, and after an AWS scaling event your service keeps hitting the **old IP** for minutes. Why?',
    answerMarkdown: `### Aggressive JVM DNS Caching

Set \`networkaddress.cache.ttl\` to a low value (e.g., \`5\`–\`10\` seconds) so Java re-resolves DNS promptly when cloud load balancer IPs rotate!`,
    codeSnippet: `// JVM arg: -Dnetworkaddress.cache.ttl=10`,
    codeLang: 'bash',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A Spring Boot microservice starts in Kubernetes and receives traffic **before** its caches and DB pool are warmed up — throwing 500s for the first 10 seconds! Fix?',
    answerMarkdown: `### Configure Startup & Readiness Probes

Kubernetes sends traffic immediately unless a **readiness probe** guards the pod! Configure \`readinessProbe\` pointing to \`/actuator/health/readiness\` (and \`startupProbe\` for slow JVM startups).`,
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
    question: 'Scenario: Your cloud bill shows huge **cross-AZ data transfer charges** between `OrderService` and `CatalogService`. How can Service Discovery slash that cost?',
    answerMarkdown: `### Enable Topology / Zone-Aware Routing

Configure **Kubernetes Topology Aware Hints** (or Eureka \`prefer-same-zone-eureka\`) so pods in \`us-east-1a\` talk to pods in \`us-east-1a\` first — cutting both latency AND cross-AZ transfer bills!`,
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
    question: 'Scenario: A third-party payment provider goes down, and suddenly **Kubernetes restarts ALL 10 of your Payment pods endlessly**! What probe mistake caused this?',
    answerMarkdown: `### External Dependency Inside \`livenessProbe\`!

If \`livenessProbe\` checks Stripe's API, Stripe going down makes K8s kill healthy pods in a restart loop! Keep **external APIs out of \`livenessProbe\`** — check only whether your own JVM is alive!`,
    codeSnippet: `// Liveness  = "Is my JVM healthy?"
// Readiness = "Is my own DB/cache ready for traffic?"`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Your Eureka Server pod crashes for 3 minutes during a maintenance window. Do live users calling `OrderService -> PaymentService` experience an outage?',
    answerMarkdown: `### No!

Thanks to **local client-side caching** in Spring Cloud, \`OrderService\` keeps calling already-known healthy \`PaymentService\` IPs normally! Only newly launched pods can't be discovered until Eureka returns.`,
    codeSnippet: `// Always run >= 2-3 Eureka nodes in prod for high availability!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You\'re migrating from EC2 + Eureka to **Kubernetes (EKS)**. Should you still run Eureka inside Kubernetes?',
    answerMarkdown: `### Remove Eureka Once Fully on Kubernetes!

Kubernetes already provides **CoreDNS + Service + Endpoints + Readiness Probes** out of the box. Running Eureka on top of K8s adds duplicate complexity, memory, and stale-cache lag for zero benefit!`,
    codeSnippet: `// Simply point services to http://payment-service:8080 (K8s DNS)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You call `webClient.get().uri("http://order-service/orders")` in Spring Boot, and it fails with `UnknownHostException: order-service` outside K8s. Why?',
    answerMarkdown: `### Missing \`@LoadBalanced\`!

Without \`@LoadBalanced\` on the \`WebClient.Builder\` bean, Spring treats \`order-service\` as a raw OS DNS hostname instead of resolving it through Service Discovery (Eureka/Consul)!`,
    codeSnippet: `@Bean
@LoadBalanced // <-- Required to resolve logical service names!
WebClient.Builder webClientBuilder() {
    return WebClient.builder();
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
];
