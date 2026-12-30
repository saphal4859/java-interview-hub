import type { Question } from '../types.js';

const TS = '2026-12-30T12:10:00.000Z';
const BATCH = 'MS-REG-30';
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
    question: 'What is a **Service Registry**, and what exact data does it store?',
    answerMarkdown: `### Live Directory of Healthy Service Instances

A **Service Registry** is a highly available key-value directory mapping each **service name** to the live **IP addresses, ports, health status, and metadata** of its running instances!

\`\`\`text
"order-service"   -> [ 10.0.1.12:8080 (UP, zone-a), 10.0.2.45:8080 (UP, zone-b) ]
"payment-service" -> [ 10.0.1.99:8080 (UP, zone-a) ]
"email-service"   -> [ 10.0.3.14:8080 (UP, zone-c) ]
\`\`\``,
    codeSnippet: `// Examples of Service Registries:
// - Netflix Eureka  (Java/Spring, AP)
// - HashiCorp Consul (multi-language, CP, health checks + KV)
// - etcd / CoreDNS  (Kubernetes native, CP)
// - Apache ZooKeeper (older, CP)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Foundation'],
  }),
  q({
    questionId: 'MS-REG-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'What are the 4 core operations every Service Registry supports?',
    answerMarkdown: `### Lifecycle of a Service Entry

1. **Register**: Pod announces *"I am \`order-service\` at \`10.0.1.12:8080\`"*.
2. **Renew / Heartbeat**: Pod proves *"I'm still alive!"* every X seconds.
3. **Fetch / Lookup**: Callers query *"Give me healthy IPs for \`payment-service\`"*.
4. **Deregister**: Pod cleanly removes itself on shutdown (or gets evicted if heartbeats stop!).`,
    codeSnippet: `Startup  -> REGISTER
Running  -> HEARTBEAT (every 30s in Eureka)
Calling  -> LOOKUP healthy instances
Shutdown -> DEREGISTER`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Foundation'],
  }),
  q({
    questionId: 'MS-REG-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'Compare **Eureka**, **Consul**, **etcd (Kubernetes)**, and **ZooKeeper**.',
    answerMarkdown: `### Registry Comparison Matrix

| Registry | CAP | Consensus | Language Focus | Extras |
|---|---|---|---|---|
| **Eureka** | **AP** | Peer replication | Java / Spring | Simple, self-preservation |
| **Consul** | **CP** | Raft | Any | KV store, DNS, Service Mesh |
| **etcd** | **CP** | Raft | Any (K8s core!) | Powers Kubernetes Services |
| **ZooKeeper** | **CP** | ZAB | Java / Kafka legacy | Mature, heavier ops |`,
    codeSnippet: `// Modern default on Kubernetes -> etcd + CoreDNS (already built-in!)
// Classic Spring Cloud (non-K8s) -> Eureka or Consul!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Foundation'],
  }),
  q({
    questionId: 'MS-REG-004',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    question: 'How do you set up a **Spring Cloud Eureka Server** in 3 lines?',
    answerMarkdown: `### Dead-Simple Setup

Add \`spring-cloud-starter-netflix-eureka-server\`, annotate the main class with **\`@EnableEurekaServer\`**, and tell it **not** to register with itself in standalone dev mode!`,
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
    question: 'Under the CAP theorem, Netflix Eureka prioritizes which two properties?',
    options: [
      { id: 'A', text: 'Consistency and Partition Tolerance (CP)' },
      { id: 'B', text: 'Availability and Partition Tolerance (AP)' },
      { id: 'C', text: 'Consistency and Availability (CA)' },
      { id: 'D', text: 'Only Consistency (C)' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Eureka Is AP!

During a network partition, Eureka continues serving cached/slightly stale service lists (**Availability**) rather than blocking lookups!`,
    codeSnippet: `// Eureka = AP | Consul, etcd, ZooKeeper = CP`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'MCQ'],
  }),
  q({
    questionId: 'MS-REG-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you make a **Eureka Server High Availability (HA)** in production?',
    answerMarkdown: `### Peer-to-Peer Cluster Across Availability Zones

Never run a **single** Eureka Server! Run **2–3 Eureka peers** pointing to each other's \`defaultZone\` URLs — each peer replicates registrations asynchronously to the others!`,
    codeSnippet: `# eureka-peer-1 registers with peer-2 and peer-3
eureka:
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
    question: 'What is **instance metadata** in a Service Registry, and how is it used?',
    answerMarkdown: `### Key-Value Tags Attached to Each Pod

You can attach metadata like \`version: v2\`, \`region: ap-south-1\`, \`canary: true\`, or \`weight: 10\` — enabling smart routing, canary deploys, and zone affinity!`,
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
    question: 'What is the **3-layer caching** inside Eureka, and why can updates feel slow?',
    answerMarkdown: `### Why Dead Pods Can Still Appear Briefly

1. **ReadWriteMap** (live state when pod registers/expires).
2. **ReadOnlyCacheMap** (updated every **30s** by default; serves client fetches fast!).
3. **Client local cache** (refreshed every **30s** by each microservice!).

Combined lag = up to **60–90 seconds**! Keep retries + short timeouts enabled!`,
    codeSnippet: `eureka:
  server:
    response-cache-update-interval-ms: 5000 # refresh server cache faster if needed`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How does **Consul** perform health checks differently from **Eureka**?',
    answerMarkdown: `### Active Probes vs Passive Heartbeats

- **Eureka**: Relies on **heartbeats** sent *by the client* (app could be hung/DB dead yet still pinging!).
- **Consul**: Runs **active HTTP/TCP/gRPC checks** (e.g., calling \`/actuator/health\`) from the local Consul agent — immediately catching broken DB connections!`,
    codeSnippet: `// Pair Eureka with spring-boot-starter-actuator + eureka.client.healthcheck.enabled=true!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is `prefer-ip-address: true` in Eureka client config, and why is it essential inside Docker/containers?',
    answerMarkdown: `### Avoid Unresolvable Container Hostnames

Containers get random internal hostnames like \`a7f3bc91d04e\` that other services can't resolve! Setting \`prefer-ip-address: true\` registers the reachable **IP address** instead!`,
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
    question: 'How do you **secure** a Service Registry so attackers can\'t register a rogue `payment-service`?',
    answerMarkdown: `### Never Leave Port \`8761\` Open Publicly!

1. Keep the registry inside a **private VPC/subnet** (never expose on the public internet!).
2. Protect endpoints with **Spring Security** (HTTP Basic / mTLS / OAuth2 tokens).
3. In Consul, enforce **ACL tokens** per service.`,
    codeSnippet: `// Rogue registration = Man-in-the-Middle attack on ALL internal traffic!
// Always: private VPC + auth + TLS/mTLS!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-012',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What happens if **two instances** register with the exact same `instance-id` in Eureka?',
    answerMarkdown: `### One Overwrites the Other!

Always make \`instance-id\` **unique per running pod** (include random value or hostname + port) so multiple instances on the same host don't collide!`,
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
    question: 'What is the **Spring Boot Actuator `eureka.client.healthcheck.enabled=true`** setting?',
    answerMarkdown: `### Report Real App Health to Eureka

Without this setting, Eureka marks a service \`UP\` as long as the JVM can send a heartbeat — even if its **database is down**! Enabling it sends Spring Actuator's real health status (\`UP\`/\`DOWN\`) to Eureka!`,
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
    question: 'How does **Raft consensus** keep **Consul / etcd** consistent?',
    answerMarkdown: `### Leader + Quorum (\`N/2 + 1\`)

A 3-node or 5-node cluster elects **1 Leader**. Every write must be replicated to a **majority (quorum)** before committing — ensuring **no split-brain** and zero stale reads!`,
    codeSnippet: `3 nodes -> survives 1 failure (quorum = 2)
5 nodes -> survives 2 failures (quorum = 3)
// Always use ODD cluster sizes (3 or 5), never 2 or 4!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Split-Brain** in a clustered Service Registry?',
    answerMarkdown: `### Two Halves Disagree on Who Is Alive

During a network partition, Cluster A and Cluster B can't see each other.
- **CP registries (Consul/etcd)** prevent split-brain by requiring **majority quorum** (minority side becomes read-only!).
- **AP registries (Eureka)** allow both sides to keep serving slightly stale data independently until healed!`,
    codeSnippet: `// Odd number of nodes (3, 5) prevents equal 50/50 split-brain ties!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'How do you inspect what services are currently registered in Spring Cloud programmatically?',
    answerMarkdown: `### \`DiscoveryClient\` API

Inject Spring Cloud's vendor-neutral **\`DiscoveryClient\`** (works with Eureka, Consul, AND Kubernetes!) to list service names and live instances!`,
    codeSnippet: `List<ServiceInstance> instances = discoveryClient.getInstances("order-service");
instances.forEach(i -> log.info("Found: {}:{}", i.getHost(), i.getPort()));`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Eureka `waitTimeInMsWhenSyncEmpty`** and why does it annoy devs?',
    answerMarkdown: `### Startup Safety Wait

By default, Eureka waits **5 minutes** if it starts with an empty registry before accepting eviction/serving normally in peer mode. Set to \`0\` in local dev for instant startup.`,
    codeSnippet: `eureka:
  server:
    wait-time-in-ms-when-sync-empty: 0 # dev only`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is the role of **`etcd`** inside Kubernetes as a Service Registry?',
    answerMarkdown: `### Single Source of Truth for the Entire Cluster

Every Kubernetes \`Pod\`, \`Service\`, and \`EndpointSlice\` is stored inside **\`etcd\`**. \`kube-dns\` / **CoreDNS** watches etcd and updates DNS records instantly as pods come and go!`,
    codeSnippet: `Pod Ready -> kube-apiserver -> etcd -> CoreDNS / kube-proxy updated automatically!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'What is **Manual Deregistration** (`OUT_OF_SERVICE`) for blue-green / maintenance draining?',
    answerMarkdown: `### Drain Gracefully Before Debugging or Patching

Setting a Eureka instance status to **\`OUT_OF_SERVICE\`** stops all new traffic from routing to that pod while keeping the process alive for inspection or draining in-flight requests!`,
    codeSnippet: `curl -X PUT http://eureka:8761/eureka/apps/ORDER-SERVICE/instance-1/status?value=OUT_OF_SERVICE`,
    codeLang: 'bash',
    tags: ['Microservices', 'Service Registry'],
  }),
  q({
    questionId: 'MS-REG-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    question: 'Why should you always run an **odd number** (3 or 5) of Consul or etcd nodes in production?',
    options: [
      { id: 'A', text: 'Even numbers are rejected by Linux firewalls' },
      { id: 'B', text: 'To achieve a strict majority quorum and prevent split-brain ties' },
      { id: 'C', text: 'To double JSON compression speed' },
      { id: 'D', text: 'Spring Boot only accepts odd ports' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Strict Majority (\`N/2 + 1\`)

3 nodes tolerates 1 failure (quorum = 2); 4 nodes ALSO only tolerates 1 failure (quorum = 3) — so 3 or 5 is strictly optimal!`,
    codeSnippet: `// 3 nodes: quorum 2 (survives 1 down) | 5 nodes: quorum 3 (survives 2 down)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'MCQ'],
  }),
  q({
    questionId: 'MS-REG-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You run 2 instances of `PaymentService` on the same Docker host, yet Eureka shows **only 1 instance**! Why?',
    answerMarkdown: `### Duplicate \`instance-id\`!

Both containers reported the exact same default \`instance-id\` (hostname + port), so the second overwrote the first! Set a unique \`instance-id\` with \`\${random.value}\` (or container ID).`,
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
    question: 'Scenario: Eureka Server shows `ORDER-SERVICE` as `UP`, yet its PostgreSQL DB is completely down — causing 500s on every request! Fix?',
    answerMarkdown: `### Enable Actuator Health Propagation

By default Eureka checks only whether the heartbeat HTTP call arrives! Add \`spring-boot-starter-actuator\` and set \`eureka.client.healthcheck.enabled=true\` so Eureka marks the instance \`DOWN\` when DB fails!`,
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
    question: 'Scenario: Your Eureka dashboard displays a **giant red banner**: `EMERGENCY! EUREKA MAY BE INCORRECTLY CLAIMING INSTANCES ARE UP`. Should you disable self-preservation in prod?',
    answerMarkdown: `### NO — Investigate the Network First!

That banner means **heartbeats dropped below 85%**. Disabling self-preservation in prod can wipe out healthy instances during a brief network blip! Check network/CPU/GC pauses on pods first — only disable it in **local dev**.`,
    codeSnippet: `// In prod: keep self-preservation TRUE and fix heartbeat/network instability!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: Services register fine inside Docker Compose, but `OrderService` gets `UnknownHostException: a3b8c9d01f22` when calling `PaymentService`. Fix?',
    answerMarkdown: `### Set \`prefer-ip-address: true\`

Container IDs aren't always resolvable by peer containers; registering the **IP address** solves it instantly!`,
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
    question: 'Scenario: You deployed a **single** Eureka Server pod on production, and when it restarted during a node upgrade, newly auto-scaled `OrderService` pods failed to register and couldn\'t join traffic! Fix?',
    answerMarkdown: `### Run a 3-Peer HA Eureka Cluster

A single registry is a SPOF for new scaling events. Deploy **3 Eureka servers** across 3 Availability Zones with peer replication enabled (or move fully to Kubernetes native Services/CoreDNS)!`,
    codeSnippet: `// Always run 3 peers across 3 AZs — never a singleton registry in production!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-026',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A security audit flags your Eureka Server because **anyone on the internal corporate VPN** can register fake services into production! How do you lock it down?',
    answerMarkdown: `### Private Network + Auth + TLS

Place Eureka in an isolated prod subnet, enable **Spring Security** authentication (or **mTLS**), and require credentials in every client's \`defaultZone\` URL / secrets manager!`,
    codeSnippet: `// Secure both the UI dashboard AND the /eureka/** registration API!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-027',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You have services written in **Java, Go, Python, and Node.js** on VMs (not Kubernetes). Should you pick Eureka or Consul?',
    answerMarkdown: `### HashiCorp Consul!

Eureka is tightly centered around Java/Spring Cloud. **Consul** is language-agnostic, exposes standard **DNS + HTTP APIs**, runs active health checks, and works identically for Go, Python, Node, and Java!`,
    codeSnippet: `// Polyglot non-K8s -> Consul wins easily!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: A pod is about to be terminated for a deploy. How do you ensure Eureka removes it **immediately** instead of waiting 90 seconds?',
    answerMarkdown: `### Graceful Shutdown Sends \`DEREGISTER\`

Enable \`server.shutdown=graceful\`! On \`SIGTERM\`, Spring Boot's Eureka client automatically calls \`DELETE /eureka/apps/{app}/{instanceId}\` so it's removed cleanly before exiting!`,
    codeSnippet: `server:
  shutdown: graceful`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: During a **2-node Consul** cluster outage, 1 node died and the **entire surviving cluster stopped accepting writes**! Why?',
    answerMarkdown: `### 2 Nodes Has Quorum = 2!

In Raft, quorum for **2 nodes** is \`floor(2/2) + 1 = 2\` — losing **even 1 node** breaks quorum! Always run **3 or 5 nodes** (3 nodes has quorum 2, tolerating 1 failure)!`,
    codeSnippet: `// 2 nodes: 0 fault tolerance!  |  3 nodes: 1 fault tolerance!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
  q({
    questionId: 'MS-REG-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    question: 'Scenario: You want **10% of canary traffic** routed only to `order-service` pods running `version: v2` using your registry metadata. How?',
    answerMarkdown: `### Metadata-Based Routing!

Tag v2 instances with \`metadata-map.version: v2\` in the registry, then configure your API Gateway / custom Spring Cloud \`ServiceInstanceListSupplier\` (or Istio \`DestinationRule\`) to filter by that metadata tag!`,
    codeSnippet: `// v1 pods: metadata version=v1 | v2 pods: metadata version=v2
// Gateway routes 10% (or X-Canary: true header) -> instances where version==v2!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Registry', 'Scenario'],
  }),
];
