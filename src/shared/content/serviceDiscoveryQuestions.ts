import type { Question } from '../types.js';

const TS = '2026-12-30T12:45:00.000Z';
const BATCH = 'MS-DISC-30-DEEP';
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
    hint: 'Cloud pods get a brand-new IP address every single time they restart or scale!',
    mentalModel:
      'Service Discovery is a dynamic phonebook that lets microservices find each other by logical name—like payment-service—instead of hardcoded IP addresses. As pods crash, restart, and auto-scale with new IPs, discovery always points callers to healthy live instances.',
    question: 'What is **Service Discovery**, and why can\'t microservices hardcode IP addresses?',
    answerMarkdown: `### 1. Real-World Analogy: Contacts App on Your Phone
You don't memorize your friend's raw phone digits every time they change carriers — you just tap **"Mom"**! Service Discovery lets \`OrderService\` call **\`http://payment-service\`** instead of \`http://10.0.1.42:8080\`!

### 2. Why Hardcoded IPs Fail in the Cloud
In Docker / Kubernetes / AWS:
- Auto-scaling spins up **5 new pods** during a sale (5 brand-new IPs!).
- A crashed pod restarts with a **completely different IP**!
- Hardcoded configs break instantly — **Service Discovery tracks live healthy IPs automatically!**`,
    codeSnippet: `// ❌ BREAKS the moment a pod restarts or scales:
webClient.get().uri("http://10.0.1.42:8080/payments");

// ✅ ALWAYS resolves to a currently healthy pod:
webClient.get().uri("http://payment-service/payments");`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery', 'Foundation'],
  }),
  q({
    questionId: 'MS-DISC-002',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Who asks the registry and picks the winning IP—the caller app, or the platform/LB?',
    mentalModel:
      'In client-side discovery (like Eureka), the caller queries the registry, caches healthy IPs locally, and picks one itself. In server-side discovery (like Kubernetes Services or AWS ALB), the caller hits a single stable DNS/VIP and the platform routes to a healthy pod transparently.',
    question: 'What are the two types of Service Discovery: **Client-Side** vs **Server-Side**?',
    answerMarkdown: `### Visual Comparison
\`\`\`text
1. CLIENT-SIDE DISCOVERY (Eureka + Spring Cloud LoadBalancer)
   OrderService --(1. "Give me payment IPs")--> [Eureka Registry]
   OrderService --(2. Picks IP & calls!)------> [Payment Pod 2]

2. SERVER-SIDE DISCOVERY (Kubernetes Service / AWS ALB)
   OrderService --(calls "http://payment-service")--> [K8s Service / LB]
                                                          \\--> [Payment Pod 2]
\`\`\`

| Feature | Client-Side (Eureka) | Server-Side (Kubernetes / ALB) |
|---|---|---|
| **Extra hop?** | No (direct call!) | Minimal (kube-proxy / ALB) |
| **App needs SDK?** | **Yes** (Eureka client) | **No!** Works for Java, Go, Python equally! |
| **Registry down impact** | Local cache keeps working | Platform manages HA natively |
| **Modern default** | Legacy VM/EC2 apps | **Kubernetes standard!** |`,
    codeSnippet: `// On Kubernetes -> ALWAYS prefer built-in Server-Side Discovery (CoreDNS + Service)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Foundation'],
  }),
  q({
    questionId: 'MS-DISC-003',
    difficulty: 'EASY',
    questionType: 'OPEN_ENDED',
    hint: 'Push = pod sends "I’m alive!" pings; Pull = platform probes `/health`.',
    mentalModel:
      'Service Discovery uses health checks to avoid routing traffic to dead pods—either passive push heartbeats (like Eureka expecting pings every 30s) or active pull probes (like Kubernetes calling /actuator/health/readiness every few seconds).',
    question: 'How does **health checking** work in Service Discovery?',
    answerMarkdown: `### Two Ways to Know If a Pod Is Still Healthy
- **📤 Push (Heartbeat — Eureka)**: Every pod pings *"I'm alive!"* every **30s**. If Eureka hears nothing for **90s**, it evicts the pod.
- **📥 Pull (Active Probe — Kubernetes / Consul)**: The platform actively calls **\`GET /actuator/health/readiness\`** every 5 seconds. The instant it fails, the pod is pulled out of rotation — **zero dead traffic!**`,
    codeSnippet: `# Kubernetes readiness probe removes unhealthy pods automatically:
readinessProbe:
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
    hint: 'One is the phonebook database; the other is the entire lookup & routing workflow.',
    mentalModel:
      'The Service Registry is the live database storing service names, IPs, ports, and health status (such as Eureka, Consul, or etcd). Service Discovery is the broader end-to-end mechanism of registering, health-checking, looking up, and routing requests to healthy instances.',
    question: 'What is the difference between **Service Discovery** and a **Service Registry**?',
    answerMarkdown: `### Clean One-Line Distinction
- **📒 Service Registry** = The **phonebook database** itself (\`Eureka\`, \`Consul\`, \`etcd\`).
- **🔍 Service Discovery** = The **entire process** (registering pods -> health checks -> lookup -> load-balanced routing!).`,
    codeSnippet: `Service Registry  = the data store ("payment-service -> [10.0.1.2, 10.0.1.9]")
Service Discovery = the mechanism that keeps it fresh & routes callers!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Foundation'],
  }),
  q({
    questionId: 'MS-DISC-005',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'It ships with CoreDNS + Service resources out of the box!',
    mentalModel:
      'Kubernetes provides built-in server-side service discovery via CoreDNS, Services, and readiness probes—eliminating the need to run Netflix Eureka inside a K8s cluster.',
    question: 'Which platform gives you **built-in Server-Side Service Discovery** via CoreDNS so you typically do NOT need Netflix Eureka?',
    options: [
      { id: 'A', text: 'Standalone JAR files on bare metal' },
      { id: 'B', text: 'Kubernetes' },
      { id: 'C', text: 'Apache Kafka' },
      { id: 'D', text: 'PostgreSQL' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Correct Answer: **B — Kubernetes**

Creating a Kubernetes \`Service\` named \`payment-service\` instantly registers DNS \`payment-service.<namespace>.svc.cluster.local\`, continuously watches pod readiness probes, and load-balances automatically!`,
    codeSnippet: `// Inside Kubernetes, just call: http://payment-service:8080/payments`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'MCQ'],
  }),
  q({
    questionId: 'MS-DISC-006',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Does the app register itself on startup, or does the orchestrator register it?',
    mentalModel:
      'With self-registration (Eureka), each app explicitly registers and renews heartbeats with the registry. With third-party registration (Kubernetes/ECS), the orchestrator automatically registers and removes pods based on health probes—keeping discovery logic completely out of application code.',
    question: 'What is **Self-Registration** vs **Third-Party Registration**?',
    answerMarkdown: `### Who Keeps the Phonebook Updated?
- **Self-Registration (Eureka)**: Your Spring Boot code carries the Eureka client library, calls \`REGISTER\` on boot, sends heartbeats, and calls \`DEREGISTER\` on shutdown.
  - *Downside*: Every language (Go, Python, Node) needs its own discovery client!
- **Third-Party Registration (Kubernetes / AWS ECS)**: A separate **registrar (the orchestrator)** watches container lifecycles and updates the registry automatically — **zero discovery code inside your apps!**`,
    codeSnippet: `Self-Reg:   App registers itself (tightly coupled to Eureka SDK)
3rd-Party:  Kubernetes updates Endpoints automatically (language-agnostic!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-007',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Callers keep a local copy of the phonebook in memory!',
    mentalModel:
      'Because client-side discovery caches the instance list locally inside every caller, existing healthy services keep talking even if Eureka goes temporarily down—only newly started or scaled pods cannot be discovered until the registry recovers.',
    question: 'What happens if the **Service Registry (Eureka)** goes temporarily down?',
    answerMarkdown: `### Good News: Existing Traffic Keeps Flowing!
Every Eureka client keeps a **local cached copy** of the registry in JVM memory!
- ✅ **\`OrderService -> PaymentService\` keeps working** using the cached IPs!
- ⚠️ Only **brand-new** or restarted pods won't be seen until Eureka comes back up!

> Still always deploy a **3-node peer-replicated Eureka cluster** across Availability Zones so it never goes fully down!`,
    codeSnippet: `// Client-side local cache survives temporary Eureka downtime gracefully!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-008',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'If 20% of heartbeats suddenly vanish, is every server dead or did the network hiccup?',
    mentalModel:
      'When Eureka loses heartbeats from more than 15% of instances, Self-Preservation Mode assumes a temporary network partition rather than mass crashes and stops evicting instances—preserving availability until heartbeats resume.',
    question: 'What is **Eureka Self-Preservation Mode**?',
    answerMarkdown: `### Why Eureka Shows That Scary Red Banner!
> *"If 50 out of 100 pods suddenly stop pinging me, did half my data center catch fire — or did ONE switch hiccup?"*

Instead of wiping half the registry (causing a total outage!), Eureka enters **Self-Preservation Mode**:
- **Threshold**: Renewals drop below **85%**.
- **Action**: **Freezes evictions** — keeps returning existing entries so healthy pods stay reachable!
- **In Prod**: **Keep \`true\`!**
- **In Local Dev**: Safe to set \`false\` so stopped laptop services vanish quickly.`,
    codeSnippet: `eureka:
  server:
    enable-self-preservation: true # ALWAYS true in production!`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-009',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'AP keeps serving slightly stale lists; CP refuses writes without majority quorum.',
    mentalModel:
      'Under CAP, Eureka chooses AP (Availability + Partition Tolerance), continuing to serve possibly stale instance lists during network splits. Consul, etcd, and ZooKeeper choose CP (Consistency + Partition Tolerance) via Raft/ZAB consensus, sacrificing availability on the minority side to guarantee consistent state.',
    question: 'How does **CAP Theorem** compare **Eureka (AP)** vs **Consul / etcd (CP)**?',
    answerMarkdown: `### Why Architects Choose One Over the Other
| Property | **Eureka (AP)** | **Consul / etcd (CP)** |
|---|---|---|
| **During network split** | Both sides keep answering (may be slightly stale) | Minority side stops writes to stay **100% consistent** |
| **Algorithm** | Peer-to-peer async replication | **Raft consensus** (majority quorum) |
| **Philosophy** | *"A slightly stale IP list beats no phonebook!"* | *"Never return wrong or conflicting cluster state!"* |`,
    codeSnippet: `Eureka (AP) -> high availability for service lookup
Consul/etcd (CP) -> strong consistency for config, locks, K8s cluster state!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-010',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'What happens when DNS rotates a pod IP, but Java remembers the old IP too long?',
    mentalModel:
      'Java caches resolved DNS addresses via networkaddress.cache.ttl—historically forever under a SecurityManager and 30s by default on modern JVMs. Lowering TTL (e.g., 5–10s) ensures microservices quickly stop calling terminated cloud pod or ALB IPs.',
    question: 'What is the **DNS Caching Pitfall** in Java microservices (especially on Kubernetes / AWS)?',
    answerMarkdown: `### The Mystery "Connection Refused" After Cloud Scaling
AWS ALB or K8s updates DNS to point to **new healthy IPs**, yet your Java service keeps slamming the **old terminated IP**!

### Fix
Set a low JVM DNS cache TTL (**5–10 seconds**) in startup flags or Java security config!`,
    codeSnippet: `java -Dnetworkaddress.cache.ttl=10 -jar order-service.jar`,
    codeLang: 'bash',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-011',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Stop receiving new traffic BEFORE Tomcat shuts down!',
    mentalModel:
      'Graceful shutdown deregisters the pod (or fails readiness), waits briefly so load balancers stop routing new requests, finishes in-flight requests cleanly, and only then exits—eliminating 502 bursts during rolling deploys.',
    question: 'How does **Graceful Shutdown** interact with Service Discovery?',
    answerMarkdown: `### Step-by-Step Zero-Downtime Shutdown
\`\`\`text
t=0s:  K8s sends SIGTERM -> marks pod Terminating (removes from Service Endpoints)
t=0s:  preStop hook runs "sleep 10" (gives kube-proxy/ALB time to update!)
t=10s: Spring Boot stops accepting NEW requests, finishes IN-FLIGHT requests!
t=15s: JVM exits cleanly -> 0 dropped requests! ✅
\`\`\``,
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
    hint: 'Same AWS Availability Zone = sub-ms latency & zero transfer charges!',
    mentalModel:
      'Zone-aware routing prefers healthy service instances in the caller’s own Availability Zone before falling back to other zones—slashing both latency and cross-AZ cloud data transfer costs.',
    question: 'What is **Zone-Aware / Topology-Aware Routing** in Service Discovery?',
    answerMarkdown: `### Save Latency AND Real Cloud Dollars!
- **Same AZ** (\`us-east-1a -> us-east-1a\`): **~0.5ms latency, \$0 transfer cost!**
- **Cross AZ** (\`us-east-1a -> us-east-1b\`): **~2ms latency, \$0.01/GB EACH way!** (Adds up to tens of thousands/month at scale!)

Zone-aware discovery routes locally first and falls back to another AZ only if the local zone has no healthy pods!`,
    codeSnippet: `Order Pod (AZ-a) --prefers--> Payment Pod (AZ-a)   [fast & free!]
                 \\--(only if AZ-a down)--> Payment Pod (AZ-b)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-013',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One annotation teaches WebClient/RestClient how to translate logical names into real IPs!',
    mentalModel:
      'Annotating a WebClient.Builder or RestClient.Builder bean with @LoadBalanced registers Spring Cloud LoadBalancer’s interceptor, which resolves logical service names like http://payment-service through active Service Discovery and picks a healthy instance.',
    question: 'How do you use **Spring Cloud LoadBalancer** with `@LoadBalanced WebClient`?',
    answerMarkdown: `### What \`@LoadBalanced\` Actually Does
Without it, Java tries to look up \`payment-service\` in OS DNS and throws **\`UnknownHostException\`**!
With \`@LoadBalanced\`, Spring intercepts the request, queries Service Discovery for healthy instances of \`payment-service\`, picks one via Round Robin, and rewrites the URL to \`http://10.0.1.42:8080/pay\`!`,
    codeSnippet: `@Bean
@LoadBalanced
WebClient.Builder loadBalancedWebClientBuilder() {
    return WebClient.builder();
}

// Now logical names work automatically:
webClientBuilder.build().get().uri("http://payment-service/api/health");`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-014',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Returns ALL pod IPs directly instead of one single virtual ClusterIP!',
    mentalModel:
      'A Kubernetes Headless Service (clusterIP: None) skips the virtual IP and makes DNS return every healthy pod’s individual IP address. This is essential for stateful clusters (Kafka, Cassandra) and gRPC client-side HTTP/2 load balancing.',
    question: 'What is a **Kubernetes Headless Service** (`clusterIP: None`), and when is it used?',
    answerMarkdown: `### Normal Service vs Headless Service
- **Normal \`ClusterIP\` Service**: DNS returns **1 virtual IP** (\`10.96.0.5\`) — great for HTTP/1.1 REST!
- **Headless Service (\`clusterIP: None\`)**: DNS returns **ALL real pod IPs** (\`[10.244.1.4, 10.244.2.9, 10.244.3.7]\`)!

**Essential for:**
- **gRPC** (client-side round-robin across pods!)
- **Kafka / Cassandra / Redis Cluster** (clients must talk directly to specific broker/leader pods!)`,
    codeSnippet: `apiVersion: v1
kind: Service
metadata:
  name: grpc-orders
spec:
  clusterIP: None   # Returns all real pod IPs via DNS!
  ports:
    - port: 9090`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-015',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Add up the 3 separate 30-second timers in Eureka!',
    mentalModel:
      'Because Eureka uses a 30s heartbeat interval, 30s read-only server cache refresh, and 30s client cache refresh (plus 90s eviction), a crashed pod can remain reachable in caller caches for ~90–120 seconds—so always pair it with short timeouts and retries.',
    question: 'What is the **propagation delay** problem in Eureka?',
    answerMarkdown: `### Why Dead Pods Linger Briefly
\`\`\`text
Pod crashes -> Eviction waits 90s -> ReadOnly cache updates every 30s -> Client cache updates every 30s
\`\`\`
That's why calling a newly crashed pod can still happen for **1–2 minutes**! Always combine discovery with **short HTTP timeouts + retries**!`,
    codeSnippet: `// Never rely on registry eviction alone — always enable timeouts + retries!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-016',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Think about polyglot non-Kubernetes VMs vs AWS ECS vs Kubernetes.',
    mentalModel:
      'Eureka fits legacy Spring Cloud Java setups, Consul fits polyglot non-Kubernetes environments with built-in KV and active health checks, AWS Cloud Map serves ECS/EC2 natively, and Kubernetes CoreDNS eliminates external registries entirely on K8s.',
    question: 'What is **AWS Cloud Map** / **Consul** compared to **Eureka**?',
    answerMarkdown: `### Pick Based on Platform & Languages
| Tool | Best Environment | Killer Feature |
|---|---|---|
| **Kubernetes CoreDNS** | EKS / GKE / AKS | Zero extra ops — built right in! |
| **Consul** | Multi-language VMs (Java, Go, Python) | Active health probes, KV store, Service Mesh |
| **AWS Cloud Map** | AWS ECS / Fargate / EC2 | Fully managed AWS native |
| **Eureka** | Classic Java / Spring Cloud (non-K8s) | Dead simple Java setup |`,
    codeSnippet: `// K8s -> CoreDNS | Polyglot VMs -> Consul | AWS ECS -> Cloud Map`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-017',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'One decides whether to RESTART the container; the other decides whether to SEND TRAFFIC.',
    mentalModel:
      'Liveness probes check whether the JVM process itself is healthy and trigger a container restart on failure. Readiness probes check whether the pod is ready to serve requests and simply remove it from Service Discovery endpoints on failure without restarting it.',
    question: 'What is **Readiness Probe** vs **Liveness Probe** in Kubernetes Service Discovery?',
    answerMarkdown: `### Never Mix These Up (Causes Massive Outages!)
| Probe | Question Asked | What Happens on Failure? | Should Check External APIs (Stripe)? |
|---|---|---|---|
| **Liveness** | *"Is my JVM frozen/deadlocked?"* | **KILLS & RESTARTS pod!** | **❌ NEVER!** |
| **Readiness** | *"Can I safely serve traffic right now?"* | **Removes pod from Service endpoints** (no restart!) | Usually NO (only own DB/startup warmup!) |`,
    codeSnippet: `// ❌ Putting Stripe check inside livenessProbe:
//    Stripe goes down -> K8s kills ALL your healthy pods in an endless crash loop!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-018',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'A sidecar proxy sits right next to every app container.',
    mentalModel:
      'A Service Mesh like Istio or Linkerd injects an Envoy sidecar proxy beside each pod that transparently handles discovery, L7 load balancing, retries, timeouts, telemetry, and mTLS—keeping resilience plumbing out of your application code.',
    question: 'How does **Service Discovery** interact with **zero-trust / Service Mesh (Istio)**?',
    answerMarkdown: `### Zero Code Changes in Java!
\`\`\`text
[Order App] -> [Envoy Sidecar] ===(mTLS + L7 LB + Retry)===> [Envoy Sidecar] -> [Payment App]
\`\`\`
The sidecar automatically watches Kubernetes endpoints, handles HTTP/2 gRPC load balancing, encrypts pod-to-pod traffic with mTLS, and reports metrics/traces!`,
    codeSnippet: `// App simply calls http://payment-service — Envoy sidecar handles the rest!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-019',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Imagine a developer laptop registering itself into production!',
    mentalModel:
      'Always isolate Service Registries strictly per environment using separate clusters, VPCs, or namespaces so a dev or staging instance can never accidentally receive production customer traffic.',
    question: 'Can you have **multiple environments** (dev, staging, prod) share the same Service Registry?',
    answerMarkdown: `### **NEVER** Mix Prod and Dev Registries!
If a dev laptop registers as \`payment-service\` inside the prod Eureka/Consul, **real customer credit cards could route to a laptop running dummy code!** Always use separate VPCs, K8s clusters, or strictly isolated registries + credentials per environment.`,
    codeSnippet: `// Strict isolation: dev-registry | staging-registry | prod-registry (private VPC!)`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery'],
  }),
  q({
    questionId: 'MS-DISC-020',
    difficulty: 'EASY',
    questionType: 'SINGLE_CHOICE',
    hint: 'Eureka favors Availability (AP) during temporary network blips.',
    mentalModel:
      'Self-Preservation Mode freezes eviction when heartbeats drop suddenly, assuming a temporary network partition rather than mass pod failure so existing callers keep working.',
    question: 'In Eureka, what does **Self-Preservation Mode** do when heartbeats drop suddenly across the cluster?',
    options: [
      { id: 'A', text: 'Deletes all registered instances immediately' },
      { id: 'B', text: 'Stops evicting instances to survive temporary network partitions' },
      { id: 'C', text: 'Shuts down the Eureka server' },
      { id: 'D', text: 'Restarts all microservice pods' },
    ],
    correctAnswers: ['B'],
    answerMarkdown: `### Correct Answer: **B**

Deleting all entries during a brief network hiccup would take down the **entire company**! Eureka preserves existing entries until heartbeats recover.`,
    codeSnippet: `// AP mindset: keep serving cached routes instead of emptying the phonebook!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'MCQ'],
  }),
  q({
    questionId: 'MS-DISC-021',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'The pod stopped listening before Kubernetes finished updating every node’s routing table!',
    mentalModel:
      'Those 502s happen because Tomcat shuts down immediately on SIGTERM while kube-proxy still routes traffic to the pod for a few seconds. Add a preStop sleep hook alongside graceful shutdown so traffic stops arriving before Tomcat closes.',
    question: 'Scenario: During every Kubernetes rolling deployment, users see a burst of **502 Bad Gateway** errors for ~5 seconds. How do you fix it?',
    answerMarkdown: `### The Race Condition Explained
1. K8s marks pod \`Terminating\` **and** sends \`SIGTERM\` **in parallel**!
2. Spring Boot shuts down Tomcat in **0.5s**.
3. \`kube-proxy\` / ALB takes **3–5s** to remove that pod IP — sending 5 seconds of traffic into a closed port (**502**!).

### Exact Fix (Zero 502s!)
1. Add \`preStop: sleep 10\` so the pod stays alive while LBs stop sending new traffic.
2. Enable \`server.shutdown=graceful\` so in-flight requests finish cleanly!`,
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
    hint: 'HTTP/2 keeps ONE long-lived TCP connection open, and ClusterIP only balances TCP connections!',
    mentalModel:
      'Kubernetes ClusterIP is an L4 load balancer that picks one pod per TCP connection. Because gRPC multiplexes all RPCs over a single persistent HTTP/2 connection, every request sticks to Pod 1. Fix it with a Headless Service plus gRPC client-side round-robin or an L7 proxy like Envoy/Linkerd.',
    question: 'Scenario: You deployed a **gRPC** service behind a normal Kubernetes `ClusterIP` Service, and 100% of traffic hits **ONLY 1 out of 5 pods**! Why?',
    answerMarkdown: `### Visual: Why L4 Breaks gRPC
\`\`\`text
OrderService ===(1 persistent HTTP/2 TCP conn)===> [K8s ClusterIP] ---> [Pricing Pod 1] 🔥 100%!
                                                                        [Pricing Pod 2] 💤 0%
                                                                        [Pricing Pod 3] 💤 0%
\`\`\`
### 2 Proven Fixes
1. **Headless Service (\`clusterIP: None\`)** + gRPC client-side \`round_robin\` policy.
2. **L7 Service Mesh (Linkerd / Istio / Envoy)** — inspects individual HTTP/2 streams and spreads EVERY RPC across all 5 pods!`,
    codeSnippet: `ManagedChannel channel = ManagedChannelBuilder.forTarget("dns:///pricing-headless:9090")
    .defaultLoadBalancingPolicy("round_robin")
    .build();`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-023',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Default lease expiration is 90 seconds—fine in prod, annoying on your laptop.',
    mentalModel:
      'Eureka waits for lease expiration (90s default) plus cache refreshes before evicting a dead instance, and self-preservation holds entries if many stop at once. For local dev only, shorten lease intervals and disable self-preservation.',
    question: 'Scenario: You stopped a local instance of `OrderService` during development, and Eureka still shows it `UP` for 90 seconds, causing requests to fail. Why?',
    answerMarkdown: `### Why It Stays Ghost-UP in Dev
- Default \`lease-expiration-duration-in-seconds\` = **90s**.
- Plus **Self-Preservation Mode** refuses to evict when 1 out of 1 or 2 services disappears!

**In \`application-dev.yml\` only**: shorten heartbeat/expiration intervals and turn self-preservation off — **never** copy that into prod!`,
    codeSnippet: `eureka:
  instance:
    lease-renewal-interval-in-seconds: 5
    lease-expiration-duration-in-seconds: 15
  server:
    enable-self-preservation: false # DEV only!`,
    codeLang: 'yaml',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-024',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Check how long the JVM caches resolved DNS records!',
    mentalModel:
      'Aggressive JVM DNS caching keeps pointing connections at rotated load-balancer IPs. Lower networkaddress.cache.ttl to 5–10 seconds so Java re-resolves DNS promptly after AWS scaling events.',
    question: 'Scenario: Your Java service is running on AWS with an ALB whose IP changes, and after an AWS scaling event your service keeps hitting the **old IP** for minutes. Why?',
    answerMarkdown: `### Fix: Shorten JVM DNS Cache TTL
Pass \`-Dnetworkaddress.cache.ttl=10\` to the JVM startup command so resolved ALB IPs expire every 10 seconds and always follow AWS scaling smoothly!`,
    codeSnippet: `java -Dnetworkaddress.cache.ttl=10 -jar app.jar`,
    codeLang: 'bash',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-025',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Don’t send live traffic before warmup finishes!',
    mentalModel:
      'Without a readiness probe, Kubernetes sends traffic as soon as the container port opens—before caches and connection pools finish warming up. Add startupProbe and readinessProbe targeting /actuator/health/readiness.',
    question: 'Scenario: A Spring Boot microservice starts in Kubernetes and receives traffic **before** its caches and DB pool are warmed up — throwing 500s for the first 10 seconds! Fix?',
    answerMarkdown: `### Guard Traffic With \`readinessProbe\`!
Enable Spring Boot Kubernetes health probes (\`management.endpoint.health.probes.enabled: true\`) and keep readiness \`OUT_OF_SERVICE\` until your warmup bean finishes loading caches & DB pools!`,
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
    hint: 'Keep pod-to-pod traffic inside the same Availability Zone whenever healthy pods exist there.',
    mentalModel:
      'Enable zone-aware / topology-aware routing so pods communicate with peers inside the same Availability Zone first—eliminating unnecessary cross-AZ AWS data transfer fees and reducing latency simultaneously.',
    question: 'Scenario: Your cloud bill shows huge **cross-AZ data transfer charges** between `OrderService` and `CatalogService`. How can Service Discovery slash that cost?',
    answerMarkdown: `### Same-AZ Routing Cuts Both Bill & Latency!
Enable **Kubernetes Topology Aware Hints** (or Eureka \`prefer-same-zone-eureka: true\`). Traffic stays inside \`us-east-1a -> us-east-1a\` (**\$0 transfer**) unless that zone loses capacity!`,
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
    hint: 'A third-party outage should NEVER cause Kubernetes to kill your healthy pods!',
    mentalModel:
      'Putting an external API check inside livenessProbe causes Kubernetes to kill healthy pods in a restart loop whenever that external vendor goes down. Liveness must only check whether the pod’s own JVM is alive.',
    question: 'Scenario: A third-party payment provider goes down, and suddenly **Kubernetes restarts ALL 10 of your Payment pods endlessly**! What probe mistake caused this?',
    answerMarkdown: `### Classic Production Anti-Pattern!
Checking Stripe inside **\`livenessProbe\`** means: *Stripe down -> K8s thinks ALL 10 Payment pods are broken -> kills & restarts them endlessly* — making recovery even harder!

**Fix:** Check **only local JVM health** in \`livenessProbe\`! Handle Stripe downtime with a **Circuit Breaker** + fallback!`,
    codeSnippet: `// livenessProbe  = "Is my JVM alive?"
// CircuitBreaker = "Is Stripe currently reachable?"`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-028',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Remember local client-side caching inside Spring Cloud!',
    mentalModel:
      'Existing traffic between already-discovered services continues normally using each client’s local cached registry. Only newly launched or restarted pods cannot be discovered until Eureka recovers—which is why production always runs 3 Eureka peers.',
    question: 'Scenario: Your Eureka Server pod crashes for 3 minutes during a maintenance window. Do live users calling `OrderService -> PaymentService` experience an outage?',
    answerMarkdown: `### Answer: **No Outage for Existing Pods!**
Because Spring Cloud caches healthy instance lists locally in memory, \`OrderService\` keeps calling known \`PaymentService\` pods cleanly during the 3-minute blip! Run **3 Eureka peers** in prod so even new deploys/scales stay uninterrupted.`,
    codeSnippet: `// Local cache keeps traffic flowing; 3-peer cluster prevents even registration gaps!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-029',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'Avoid maintaining two overlapping service discovery systems!',
    mentalModel:
      'Remove Eureka once fully on Kubernetes. Kubernetes natively provides CoreDNS, Services, Endpoints, readiness probes, and load balancing—running Eureka on top only adds redundant memory, lag, and operational complexity.',
    question: 'Scenario: You\'re migrating from EC2 + Eureka to **Kubernetes (EKS)**. Should you still run Eureka inside Kubernetes?',
    answerMarkdown: `### Remove Eureka!
During the hybrid migration (half EC2, half EKS), you may bridge briefly — **but once fully on EKS, delete Eureka!** Kubernetes \`Service\` + CoreDNS already does discovery faster, natively, and for every language.`,
    codeSnippet: `// Just call http://payment-service:8080 (native K8s DNS)!`,
    codeLang: 'text',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
  q({
    questionId: 'MS-DISC-030',
    difficulty: 'MEDIUM',
    questionType: 'OPEN_ENDED',
    hint: 'How does Spring know `order-service` is a registry name and not a real DNS domain?',
    mentalModel:
      'Without @LoadBalanced on the WebClient.Builder or RestClient.Builder bean, Spring passes the logical name directly to OS DNS and throws UnknownHostException. Adding @LoadBalanced attaches Spring Cloud LoadBalancer to resolve it via Service Discovery.',
    question: 'Scenario: You call `webClient.get().uri("http://order-service/orders")` in Spring Boot, and it fails with `UnknownHostException: order-service` outside K8s. Why?',
    answerMarkdown: `### Missing \`@LoadBalanced\` Annotation!
Without \`@LoadBalanced\`, \`WebClient\` has no idea \`order-service\` lives inside Eureka/Consul — it asks the OS DNS, which responds *"Never heard of it!"*`,
    codeSnippet: `@Bean
@LoadBalanced // <-- Enables Service Discovery + Load Balancing!
WebClient.Builder webClientBuilder() {
    return WebClient.builder();
}`,
    codeLang: 'java',
    tags: ['Microservices', 'Service Discovery', 'Scenario'],
  }),
];
