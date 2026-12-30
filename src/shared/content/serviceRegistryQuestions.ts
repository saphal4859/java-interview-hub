import type { Question } from '../types.js';

const TS = '2026-12-30T13:10:00.000Z';
const BATCH = 'MS-REG-30-V3';
const CONCEPT = 'microservices.architecture-and-communication.service-registry';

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
    codeLang: 'yaml',
    hint: '',
    mentalModel: '',
    followUps: [],
    rubric: [],
    options: [],
    correctAnswers: [],
    designStages: [],
    tags: ['Microservices', 'Service Registry'],
    sourceBatch: BATCH,
    status: 'ACTIVE',
    createdAt: TS,
    updatedAt: TS,
    ...partial,
  };
}

export const SERVICE_REGISTRY_QUESTIONS: Question[] = [
  q({
    questionId: 'MS-REG-001',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'A live key-value directory mapping service names to healthy pod addresses.',
    mentalModel:
      'A Service Registry is a live directory storing each service name along with the IP addresses, ports, health status, and metadata of its running instances.',
    question: 'What is a **Service Registry**, and what exact data does it store?',
    answerMarkdown: `A **service registry** is the central directory that tracks every running microservice instance. For each logical service name, it stores instance IP addresses, ports, health status, last heartbeat timestamp, and optional metadata tags (such as version or availability zone).

\`\`\`text
"order-service"   -> [10.0.1.12:8080 (UP, zone-a), 10.0.2.45:8080 (UP, zone-b)]
"payment-service" -> [10.0.1.99:8080 (UP, zone-a)]
\`\`\`

Common registries include **Netflix Eureka**, **HashiCorp Consul**, **etcd** (used by Kubernetes), and **ZooKeeper**.`,
    codeSnippet: `// Registry examples: Eureka (AP) | Consul (CP) | etcd / K8s (CP) | ZooKeeper (CP)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Foundation'],
  }),
  q({
    questionId: 'MS-REG-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Register, renew/heartbeat, fetch/lookup, and deregister.',
    mentalModel:
      'Every service registry supports four lifecycle actions: registering new instances, renewing leases via heartbeats, fetching healthy instances for callers, and deregistering exiting instances.',
    question: 'What are the 4 core operations every Service Registry supports?',
    answerMarkdown: `Every instance follows the same four-step lifecycle:
1. **Register:** On startup, the service records its name, IP, port, and metadata.
2. **Renew (heartbeat):** Periodically proves it is still alive so its lease does not expire.
3. **Fetch / Lookup:** Callers query for healthy instances of a target service.
4. **Deregister:** On graceful shutdown, the instance removes itself (or gets evicted if heartbeats stop).`,
    codeSnippet: `Startup -> REGISTER | Running -> HEARTBEAT | Calling -> LOOKUP | Shutdown -> DEREGISTER`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Foundation'],
  }),
  q({
    questionId: 'MS-REG-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Compare CAP choice, consensus model, and language ecosystem.',
    mentalModel:
      'Eureka is AP and Java-focused; Consul is CP with Raft, active health checks, and polyglot DNS/HTTP APIs; etcd is CP and powers Kubernetes natively; ZooKeeper is an older CP coordinator.',
    question: 'Compare **Eureka**, **Consul**, **etcd (Kubernetes)**, and **ZooKeeper**.',
    answerMarkdown: `| Registry | CAP | Consensus | Language Focus | Extras |
|---|---|---|---|---|
| **Eureka** | AP | Peer replication | Java / Spring Cloud | Simple setup, self-preservation |
| **Consul** | CP | Raft | Any language | Active health checks, KV store, service mesh |
| **etcd** | CP | Raft | Any (via K8s) | Backing store for Kubernetes Services |
| **ZooKeeper** | CP | ZAB | Java / legacy systems | Mature, heavier operations |

On Kubernetes, \`etcd\` + CoreDNS is already built in, so no separate registry is needed.`,
    codeSnippet: `// K8s -> built-in etcd + CoreDNS | Non-K8s polyglot -> Consul | Legacy Spring -> Eureka`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Foundation'],
  }),
  q({
    questionId: 'MS-REG-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Add the Eureka server starter and annotate the main class with @EnableEurekaServer.',
    mentalModel:
      'A standalone Spring Cloud Eureka Server requires adding spring-cloud-starter-netflix-eureka-server, annotating the main class with @EnableEurekaServer, and disabling self-registration in dev mode.',
    question: 'How do you set up a **Spring Cloud Eureka Server** in 3 lines?',
    answerMarkdown: `Add the \`spring-cloud-starter-netflix-eureka-server\` dependency, annotate your Spring Boot entry class with **\`@EnableEurekaServer\`**, and in standalone local development set \`register-with-eureka: false\` and \`fetch-registry: false\` so it does not try to register with itself.`,
    codeSnippet: `@SpringBootApplication
@EnableEurekaServer
public class RegistryApp {
    public static void main(String[] args) {
        SpringApplication.run(RegistryApp.class, args);
    }
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Registry', 'Foundation'],
  }),
  q({
    questionId: 'MS-REG-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Eureka prefers returning slightly stale data over blocking lookups.',
    mentalModel:
      'Eureka chooses Availability and Partition Tolerance (AP), continuing to answer lookups during network partitions.',
    question: 'Under the CAP theorem, Netflix Eureka prioritizes which two properties?',
    options: [
      { id: 'A', text: 'Consistency and Partition Tolerance (CP)' },
      { id: 'B', text: 'Availability and Partition Tolerance (AP)' },
      { id: 'C', text: 'Consistency and Availability (CA)' },
      { id: 'D', text: 'Only Consistency (C)' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B — Availability and Partition Tolerance (AP).**

During a network split, Eureka keeps serving instance lists (possibly slightly stale) instead of refusing lookups. Consul, etcd, and ZooKeeper prioritize CP.`,
    codeSnippet: `// Eureka = AP | Consul / etcd / ZooKeeper = CP`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'MCQ'],
  }),
  q({
    questionId: 'MS-REG-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Run 2–3 peer Eureka servers across zones pointing to each other.',
    mentalModel:
      'Deploy two or three Eureka peer nodes across Availability Zones with register-with-eureka and fetch-registry enabled, each listing the other peers in defaultZone so registrations replicate.',
    question: 'How do you make a **Eureka Server High Availability (HA)** in production?',
    answerMarkdown: `Never run a single Eureka instance in production. Run **2–3 Eureka servers** across separate Availability Zones and point each server's \`defaultZone\` at the other peers. Each peer replicates incoming registrations asynchronously so clients remain covered if one node restarts.`,
    codeSnippet: `eureka:
  client:
    register-with-eureka: true
    fetch-registry: true
    service-url:
      defaultZone: http://eureka-2:8761/eureka/,http://eureka-3:8761/eureka/`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Attach key-value tags like version, zone, or canary to each registered instance.',
    mentalModel:
      'Instance metadata stores custom key-value tags (such as version or zone) on each registered pod, enabling canary routing, version filtering, and zone-aware load balancing.',
    question: 'What is **instance metadata** in a Service Registry, and how is it used?',
    answerMarkdown: `**Instance metadata** is a map of custom key-value pairs attached to an instance registration—for example, \`version: v2\`, \`zone: ap-south-1a\`, or \`canary: true\`. Gateways and custom load balancers read these tags to route specific headers, canary slices, or same-zone traffic.`,
    codeSnippet: `eureka:
  instance:
    metadata-map:
      version: "v2"
      zone: "ap-south-1a"
      canary: "true"`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Three caches: server read-write map, server read-only cache, and client local cache.',
    mentalModel:
      'Eureka caches data in three layers—ReadWriteMap, ReadOnlyCacheMap (30s sync), and the client’s local cache (30s refresh)—which improves read speed but delays visibility of crashed instances.',
    question: 'What is the **3-layer caching** inside Eureka, and why can updates feel slow?',
    answerMarkdown: `Eureka optimizes read performance with three layers:
1. **\`ReadWriteMap\`:** Receives live registrations and evictions immediately.
2. **\`ReadOnlyCacheMap\`:** Served to clients and refreshed from \`ReadWriteMap\` every 30s by default.
3. **Client local cache:** Each microservice fetches updates roughly every 30s.

Combined with lease expiration, changes can take 1–2 minutes to propagate everywhere—which is why short HTTP timeouts and retries remain essential.`,
    codeSnippet: `eureka:
  server:
    response-cache-update-interval-ms: 5000`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Consul actively calls health endpoints; Eureka relies on client heartbeats.',
    mentalModel:
      'Eureka relies on passive client heartbeats by default, whereas Consul executes active HTTP/TCP/gRPC checks—catching broken database connections or dead endpoints faster.',
    question: 'How does **Consul** perform health checks differently from **Eureka**?',
    answerMarkdown: `By default, **Eureka** only checks whether a client's heartbeat arrives—meaning a service whose database is down can still look \`UP\`. **Consul** runs active HTTP, TCP, or gRPC probes against the service (such as \`/actuator/health\`) and marks it unhealthy immediately when checks fail. In Eureka, enable \`eureka.client.healthcheck.enabled=true\` to propagate real Actuator status.`,
    codeSnippet: `eureka:
  client:
    healthcheck:
      enabled: true`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Container IDs are often not resolvable by other containers.',
    mentalModel:
      'Setting prefer-ip-address: true tells Eureka to register the pod’s reachable IP address rather than an unresolvable Docker container hostname.',
    question: 'What is `prefer-ip-address: true` in Eureka client config, and why is it essential inside Docker/containers?',
    answerMarkdown: `Containers often report random hostnames (like \`a7f3bc91d04e\`) that other services cannot resolve over DNS. Setting \`prefer-ip-address: true\` registers the container's IP address directly so callers can connect reliably.`,
    codeSnippet: `eureka:
  instance:
    prefer-ip-address: true`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Prevent unauthorized services from registering fake endpoints.',
    mentalModel:
      'Place the registry inside a private network and protect both its UI and registration APIs with authentication, TLS/mTLS, or ACL tokens so rogue services cannot hijack traffic.',
    question: 'How do you **secure** a Service Registry so attackers can\'t register a rogue `payment-service`?',
    answerMarkdown: `An exposed registry lets an attacker register a malicious instance and intercept internal traffic. Protect it in three ways:
- Keep it inside a **private VPC/subnet**—never on the public internet.
- Require **authentication** (Spring Security Basic/OAuth2 or **mTLS**) on both the dashboard and registration endpoints.
- In Consul, enforce scoped **ACL tokens** per service.`,
    codeSnippet: `// Never expose port 8761 publicly; enforce private network + auth + TLS`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'The second registration overwrites the first if instance IDs match.',
    mentalModel:
      'Include a unique identifier such as ${random.value} in instance-id so multiple instances running on the same host do not overwrite each other in Eureka.',
    question: 'What happens if **two instances** register with the exact same `instance-id` in Eureka?',
    answerMarkdown: `Eureka keys each entry by \`instance-id\`, so the second instance silently **overwrites** the first—making only one instance visible and cutting your capacity in half. Always include a unique suffix like \`\${random.value}\` or the container ID.`,
    codeSnippet: `eureka:
  instance:
    instance-id: "\${spring.application.name}:\${random.value}"`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Send real Spring Actuator health instead of relying only on heartbeats.',
    mentalModel:
      'Enabling eureka.client.healthcheck.enabled=true reports Spring Boot Actuator’s real UP/DOWN health status to Eureka instead of only verifying that heartbeats arrive.',
    question: 'What is the **Spring Boot Actuator `eureka.client.healthcheck.enabled=true`** setting?',
    answerMarkdown: `Without this flag, Eureka marks an instance \`UP\` as long as heartbeats arrive—even if Actuator reports \`DOWN\` because the database connection failed. Turning it on propagates real Actuator health state into Eureka so broken instances stop receiving traffic.`,
    codeSnippet: `eureka:
  client:
    healthcheck:
      enabled: true`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Each Eureka server registers with its peers and asynchronously replicates registrations/heartbeats.',
    mentalModel:
      'In HA mode, Eureka servers point their defaultZone at each other and replicate registrations and renewals asynchronously—if one peer dies, surviving peers keep serving clients.',
    question: 'How does a **Eureka Server sync registrations across multiple peers** in High Availability (HA) mode?',
    answerMarkdown: `Eureka uses **peer-to-peer replication** rather than strict leader-follower consensus. Each Eureka Server lists the other peer URLs in \`defaultZone\`.

When a microservice registers, renews, or deregisters on Node A, Node A forwards that update asynchronously to Node B (and C). Even during a temporary network split, each node keeps serving its cached registry to prioritize availability (AP).`,
    codeSnippet: `# Eureka Node 1
eureka:
  client:
    register-with-eureka: true
    fetch-registry: true
    service-url:
      defaultZone: http://eureka-2:8761/eureka/`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry', 'Eureka'],
  }),
  q({
    questionId: 'MS-REG-015',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: '@EnableEurekaServer turns the app into the registry; clients include the starter-netflix-eureka-client dependency.',
    mentalModel:
      'A Eureka Server uses @EnableEurekaServer and disables registering with itself in standalone mode; microservices act as Eureka Clients by adding the starter dependency and configuring defaultZone.',
    question: 'What is the difference between setting up a **Eureka Server** vs registering a **Eureka Client** in Spring Boot?',
    answerMarkdown: `- **Eureka Server (the registry):** Add \`spring-cloud-starter-netflix-eureka-server\`, annotate the main class with \`@EnableEurekaServer\`, and set \`register-with-eureka: false\` / \`fetch-registry: false\` in single-node mode.
- **Eureka Client (each microservice):** Add \`spring-cloud-starter-netflix-eureka-client\`, set \`spring.application.name\`, and point \`eureka.client.service-url.defaultZone\` to the registry. Auto-configuration handles registration automatically.`,
    codeSnippet: `// Server
@SpringBootApplication
@EnableEurekaServer
public class RegistryApp {}

// Client application.yml
spring:
  application:
    name: order-service
eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka/`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Registry', 'Eureka'],
  }),
  q({
    questionId: 'MS-REG-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Inject Spring Cloud’s vendor-neutral DiscoveryClient bean.',
    mentalModel:
      'Use Spring Cloud’s DiscoveryClient interface to inspect registered services and instance metadata programmatically across Eureka, Consul, or Kubernetes.',
    question: 'How do you inspect what services are currently registered in Spring Cloud programmatically?',
    answerMarkdown: `Inject Spring Cloud's **\`DiscoveryClient\`** interface. Because it is vendor-neutral, the same code works whether you back discovery with Eureka, Consul, or Kubernetes.`,
    codeSnippet: `List<ServiceInstance> instances = discoveryClient.getInstances("order-service");
instances.forEach(i -> log.info("Instance: {}:{}", i.getHost(), i.getPort()));`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Default renewal is 30s and expiration is 90s—shorter timers speed eviction but add heartbeat load.',
    mentalModel:
      'lease-renewal-interval-in-seconds sets how often the client sends a heartbeat (default 30s), and lease-expiration-duration-in-seconds sets how long Eureka waits before evicting it (default 90s).',
    question: 'How do Eureka heartbeat timers (`lease-renewal-interval-in-seconds` and `lease-expiration-duration-in-seconds`) work?',
    answerMarkdown: `These two properties control how fast Eureka detects dead instances:
- **\`lease-renewal-interval-in-seconds\` (default \`30\`):** How often the client sends a heartbeat to say "I'm still up."
- **\`lease-expiration-duration-in-seconds\` (default \`90\`):** How long Eureka waits without a heartbeat before removing the instance.

Lower values detect crashes faster, but increase network chatter and make brief GC pauses more likely to trigger false evictions. Keep expiration roughly **3x** the renewal interval.`,
    codeSnippet: `eureka:
  instance:
    lease-renewal-interval-in-seconds: 30
    lease-expiration-duration-in-seconds: 90`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry', 'Eureka'],
  }),
  q({
    questionId: 'MS-REG-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'All Kubernetes Service and Endpoint records live inside etcd.',
    mentalModel:
      'etcd stores Kubernetes cluster state including Services and EndpointSlices, while CoreDNS and kube-proxy watch those updates to route traffic automatically.',
    question: 'What is the role of **`etcd`** inside Kubernetes as a Service Registry?',
    answerMarkdown: `**\`etcd\`** is the consistent key-value store backing Kubernetes. Every Pod, Service, and \`EndpointSlice\` record lives in \`etcd\`. As pods become ready or terminate, CoreDNS and \`kube-proxy\` watch those changes and update DNS and routing rules automatically.`,
    codeSnippet: `Pod Ready -> kube-apiserver -> etcd -> CoreDNS / kube-proxy`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Stop routing new traffic to a pod while keeping it running for inspection.',
    mentalModel:
      'Setting an instance status to OUT_OF_SERVICE removes it from caller traffic while keeping the JVM running for debugging or graceful draining.',
    question: 'What is **Manual Deregistration** (`OUT_OF_SERVICE`) for blue-green / maintenance draining?',
    answerMarkdown: `Before taking a node down for maintenance or capturing a heap dump, you can mark its status as **\`OUT_OF_SERVICE\`** in Eureka. Load balancers stop sending new requests to it while the process stays alive so in-flight work finishes and you can inspect it safely.`,
    codeSnippet: `curl -X PUT http://eureka:8761/eureka/apps/ORDER-SERVICE/inst-1/status?value=OUT_OF_SERVICE`,
    codeLang: 'bash',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Quorum requires strictly more than half of the nodes.',
    mentalModel:
      'Odd cluster sizes (3 or 5) give clean majority quorums to prevent split-brain ties without wasting an extra node.',
    question: 'Why should you always run an **odd number** (3 or 5) of Consul or etcd nodes in production?',
    options: [
      { id: 'A', text: 'Even numbers are rejected by Linux firewalls' },
      { id: 'B', text: 'To achieve a strict majority quorum and prevent split-brain ties' },
      { id: 'C', text: 'To double JSON compression speed' },
      { id: 'D', text: 'Spring Boot only accepts odd ports' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `**Correct answer: B.**

A 3-node cluster tolerates 1 failure (quorum = 2). Adding a 4th node still only tolerates 1 failure (quorum = 3), so odd sizes (3 or 5) provide optimal fault tolerance without wasted nodes.`,
    codeSnippet: `// 3 nodes: quorum 2 (1 failure) | 5 nodes: quorum 3 (2 failures)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'MCQ'],
  }),
  q({
    questionId: 'MS-REG-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Both instances likely share the same default instance-id.',
    mentalModel:
      'Both PaymentService instances registered the same instance-id, so one overwrote the other. Add ${random.value} (or container ID) to make instance-id unique.',
    question: 'Scenario: You run 2 instances of `PaymentService` on the same Docker host, yet Eureka shows **only 1 instance**! Why?',
    answerMarkdown: `When both containers generate the same default \`instance-id\`, Eureka treats the second registration as an update to the first and overwrites it. Configure a unique \`instance-id\` using \`\${random.value}\` or the container ID.`,
    codeSnippet: `eureka:
  instance:
    instance-id: "\${spring.application.name}:\${random.value}"`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-022',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Heartbeats alone do not detect a broken database connection.',
    mentalModel:
      'Add Spring Boot Actuator and enable eureka.client.healthcheck.enabled=true so Eureka marks the instance DOWN when its database health check fails.',
    question: 'Scenario: Eureka Server shows `ORDER-SERVICE` as `UP`, yet its PostgreSQL DB is completely down — causing 500s on every request! Fix?',
    answerMarkdown: `By default, Eureka only checks whether heartbeats arrive—not whether the app's database is reachable. Enable Actuator health propagation so real \`DOWN\` status updates Eureka immediately.`,
    codeSnippet: `eureka:
  client:
    healthcheck:
      enabled: true`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Keep self-preservation on in production and investigate why heartbeats dropped.',
    mentalModel:
      'Do not disable self-preservation in production. Investigate why heartbeats dropped below 85% (network blip, CPU starvation, or GC pauses) first.',
    question: 'Scenario: Your Eureka dashboard displays a **giant red banner**: `EMERGENCY! EUREKA MAY BE INCORRECTLY CLAIMING INSTANCES ARE UP`. Should you disable self-preservation in prod?',
    answerMarkdown: `No—leave self-preservation enabled in production. That warning means fewer than 85% of expected heartbeats arrived, which could indicate a network glitch, CPU starvation, or long GC pauses. Disabling it risks wiping healthy pods out of the registry during a temporary blip; investigate the root cause instead.`,
    codeSnippet: `// In prod: keep self-preservation true; check network, CPU, and GC pauses`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Register the container IP instead of its random hostname.',
    mentalModel:
      'Set eureka.instance.prefer-ip-address: true so callers connect using the reachable container IP instead of an unresolvable Docker ID.',
    question: 'Scenario: Services register fine inside Docker Compose, but `OrderService` gets `UnknownHostException: a3b8c9d01f22` when calling `PaymentService`. Fix?',
    answerMarkdown: `\`a3b8c9d01f22\` is a Docker container hostname that peer containers cannot resolve. Set \`prefer-ip-address: true\` so Eureka registers the container's IP address instead.`,
    codeSnippet: `eureka:
  instance:
    prefer-ip-address: true`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-025',
    difficulty: 'HARD',
    questionType: 'OPEN_ENDED',
    hint: 'Run a peer-replicated cluster across zones, or use Kubernetes native discovery.',
    mentalModel:
      'Deploy a 3-node peer-replicated Eureka cluster across Availability Zones so registrations remain available during restarts or node upgrades.',
    question: 'Scenario: You deployed a **single** Eureka Server pod on production, and when it restarted during a node upgrade, newly auto-scaled `OrderService` pods failed to register and couldn\'t join traffic! Fix?',
    answerMarkdown: `A single registry instance is a single point of failure for new registrations and scaling events. Run **3 peer-replicated Eureka nodes** across separate Availability Zones (or migrate to Kubernetes native Services/CoreDNS if you are already running on K8s).`,
    codeSnippet: `// Always run >= 3 peer-replicated registry nodes in production`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Restrict network access and require authentication + TLS.',
    mentalModel:
      'Lock Eureka inside a private subnet, enable Spring Security auth (or mTLS) on both the UI and registration endpoints, and store credentials in a secrets manager.',
    question: 'Scenario: A security audit flags your Eureka Server because **anyone on the internal corporate VPN** can register fake services into production! How do you lock it down?',
    answerMarkdown: `Place the registry in an isolated production subnet, require authentication (or mTLS) via Spring Security on both the dashboard and \`/eureka/**\` APIs, and distribute credentials strictly to authorized services through a secrets manager.`,
    codeSnippet: `// Protect both the Eureka UI and /eureka/** registration API`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Consul works identically across Java, Go, Python, and Node via DNS and HTTP.',
    mentalModel:
      'Choose Consul for polyglot non-Kubernetes environments because it is language-agnostic, exposes standard DNS/HTTP APIs, and performs active health checks.',
    question: 'Scenario: You have services written in **Java, Go, Python, and Node.js** on VMs (not Kubernetes). Should you pick Eureka or Consul?',
    answerMarkdown: `Pick **Consul**. Eureka is geared mainly toward Java/Spring Cloud apps. Consul works cleanly across any language using standard DNS and HTTP APIs, performs active health checks, and adds KV config and ACL support.`,
    codeSnippet: `// Polyglot VMs -> Consul | Java-only Spring VMs -> Eureka`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Graceful shutdown sends an explicit DEREGISTER call on SIGTERM.',
    mentalModel:
      'Enable server.shutdown=graceful so Spring Boot sends an explicit DELETE deregistration request to Eureka on SIGTERM instead of waiting 90 seconds for lease expiry.',
    question: 'Scenario: A pod is about to be terminated for a deploy. How do you ensure Eureka removes it **immediately** instead of waiting 90 seconds?',
    answerMarkdown: `Enable graceful shutdown (\`server.shutdown=graceful\`). When Kubernetes sends \`SIGTERM\`, Spring Boot's Eureka client explicitly sends a \`DEREGISTER\` call to Eureka before shutting down, rather than letting the lease sit for 90 seconds.`,
    codeSnippet: `server:
  shutdown: graceful`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Multiple caching layers (server read cache + client 30s refresh) cause stale reads briefly after shutdown.',
    mentalModel:
      'Stale entries linger briefly because Eureka caches registrations on the server and each client refreshes every 30s. Fix it with graceful shutdown deregistration, draining sleep, and client retries on connection refused.',
    question: 'Scenario: You configure `OrderService` to call `PAYMENT-SERVICE` through Eureka, and sometimes calls hit an instance that was **just shut down 10 seconds ago**. Why does this happen and how do you mitigate it?',
    answerMarkdown: `Eureka is eventually consistent across multiple caches: the server's read-only cache refreshes every 30s, and \`OrderService\` fetches registry updates every 30s. So a recently terminated pod can stay in a client's cache for up to ~30–60 seconds.

**Mitigation:**
1. Enable **graceful shutdown** so the stopping pod deregisters immediately and finishes in-flight requests.
2. Add a short **preStop delay** (e.g., 10–15s) before shutting down the port.
3. Configure safe **retries** (for idempotent calls) on \`ConnectException\` so callers transparently hit another healthy pod.`,
    codeSnippet: `server:
  shutdown: graceful
spring:
  lifecycle:
    timeout-per-shutdown-phase: 20s`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Tag v2 instances in metadata and filter on that tag in the router/gateway.',
    mentalModel:
      'Attach metadata-map.version: v2 when registering canary pods and configure your gateway or custom load balancer (or Istio DestinationRule) to route 10% of traffic to that tag.',
    question: 'Scenario: You want **10% of canary traffic** routed only to `order-service` pods running `version: v2` using your registry metadata. How?',
    answerMarkdown: `Register v2 instances with \`metadata-map.version: "v2"\`. Then configure your API Gateway, Spring Cloud \`ServiceInstanceListSupplier\`, or service mesh (\`DestinationRule\`) to split traffic—routing 90% to \`version=v1\` and 10% (or requests carrying a test header) to \`version=v2\`.`,
    codeSnippet: `// v1 pods: metadata version=v1 | v2 pods: metadata version=v2
// Route 10% (or X-Canary: true) -> version=v2`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
];
