---
title: "SPDZ"
tags: ["Multiparty Computation"]
---

# SPDZ

### ([Paper](https://link.springer.com/chapter/10.1007/978-3-642-32009-5_38#preview))
*(These are notes that I wrote with Ryan Cao!)*
<aside class="callout">
<h3>
What is SPDZ?
</h3>

</aside>

SPDZ is a malicious-secure protocol, secure against $n-1$ out of $n$ actively adversarial players. The high-level idea is that each share $\color{hotpink} \langle x \rangle$ must be *authenticated* using a MAC ($\color{forestgreen}\alpha x$), such that at the end every share that is opened can be checked against this MAC. Only then is the output of the circuit revealed. Rather than having a separate MAC key for each share, there is a global MAC key **$\color{forestgreen} \alpha$ for each circuit.

SPDZ is split into two parts, an online phase and an offline, pre-processing phase. We assume the protocol takes place in a finite field $\mathbb{F}_{p^k}$.

## Share Representation

Party $i$ ($\mathcal{P}_i$)’s share is represented as follows:

$$
\color{Hotpink} \langle x \rangle = (x_i, (\alpha x)_i)
$$

Moreover, $\mathcal{P}_i$ also owns a share of the global MAC key, $\color{forestgreen} \alpha_i$, such that:

$$
\color{hotpink}{\sum_{i}\alpha_i} \color{default}= \color{forestgreen} \alpha \color{default}, \color{hotpink} \sum_{i}(\alpha x)_i \color{default} = \color{forestgreen} \alpha x \color{default}, \color{hotpink}\sum_{i}x_i \color{default}= \color{hotpink}x \color{default}.
$$

<aside class="callout">
<h3>
Linear Operations
</h3>
</aside>

Linear operations can be computed locally by each of the parties as follows:

**Addition of Shares**

$$
\color{hotpink}
\langle x + y \rangle = (x_i + y_i, (\alpha x)_i + (\alpha y)_i)
$$

We can verify the above by seeing that $\sum_{i}({x_i + y_i}) = (x + y)$ and that $\sum_{i}\big((\alpha x)_i + (\alpha y)_i \big) = \alpha(x + y)$.

 **Addition by a Constant**

For $\mathcal{P}_{i \neq 1}$:

$$
\color{hotpink}

\langle x + c \rangle = (x_i , (\alpha x)_i + \alpha_ic)
$$

For $\mathcal{P}_1$:

$$
\color{hotpink}
\langle x + c \rangle = (x_1 + c, (\alpha x)_1 + \alpha_1c)
$$

We can see that $(x_1 + c) + \sum_{i \neq 1}x_i = x + c$, and that $\sum_{i}{\big((\alpha x)_i + \alpha_i c\big)} = \alpha x + \alpha c = \alpha(x + c)$.

**Multiplication by a Constant**

$$
\color{hotpink}

\langle cx \rangle = (cx_i , c(\alpha x)_i )
$$

And we can see that $\sum_{i}(cx_i) = cx$, and that $\sum_{i}c(\alpha x)_i = \alpha(cx)$.

<aside class="callout">
<h3>
Multiplication
</h3>
</aside>

We assume that we have access to an *authenticated* Beaver triple, i.e., that we have shares $\langle a \rangle, \langle b \rangle, \langle c \rangle$ such that $ab = c$. We go over how to authenticate the Beaver triple in the next section.

In order to get shares $\color{hotpink} \langle xy \rangle$, first the parties **partially open** the value $\delta = x - a$ and $\epsilon = y - b$. A **partial opening** is when the parties reveal the share of the *data* (in this case, $(x - a)_i$ and $(y - b)_i$) but not the share of the MAC. Parties keep track of all partially opened values and defer the MAC check to the end of the protocol.

Then, the parties compute their shares:

For $\mathcal{P}_{i \neq 1}$:

$$
\color{hotpink} \langle xy \rangle = 
(c_i + \delta y_i + \epsilon x_i, \alpha c_i + \delta(\alpha y)_i + \epsilon(\alpha x_i) -\alpha_i \delta \epsilon)
$$

For $\mathcal{P}_1$:

$$
\color{hotpink} \langle xy \rangle = 
(c_1 + \delta y_1 + \epsilon x_1 - \delta\epsilon, \alpha c_1 + \delta(\alpha y)_1 + \epsilon(\alpha x_1) - \alpha_1 \delta \epsilon)
$$

We can see that $(c_1 + \delta y_1 + \epsilon x_1 - \delta \epsilon) + \sum_{i \neq 1}(c_i + \delta y_i + \epsilon x_i) = c + \delta y + \epsilon x - \delta\epsilon$:

$$
\begin{align*}
&= c + (x-a)y + (y - b)x - (x-a)(y-b) \\
&= c + xy - ay + xy - bx - xy + ay - ab + xb \\
&= c + xy - ab \\
&= xy
\end{align*}
$$

Similarly, we can see that $\sum_{i}{\big(\alpha c_i + \delta(\alpha y)_i + \epsilon(\alpha x_i) -\alpha_i \delta \epsilon}\big) = \alpha(c + \delta y + \epsilon x - \delta\epsilon) = \alpha(xy)$.

<aside class="callout">
<h3>
Authenticating Beaver Triples
</h3>
</aside>

In order to authenticate a Beaver triple $\langle a \rangle, \langle b \rangle, \langle c \rangle$, we “sacrifice” another triple $\langle f \rangle, \langle g \rangle, \langle h \rangle$. The parties also open a **committed random value** $\color{darkturquoise} 
\llbracket t \rrbracket$. We go over commitments in a future section. The parties then partially open $ta - f = \sigma$ and $b - g = \rho$. Then, they compute the following shares of $0$:

For party $\mathcal{P}_{i \neq 1}:$

$$
\langle 0 \rangle = (tc_i - h_i- \sigma g_i - \rho f_i, t(\alpha c)_i - (\alpha h)_i - \sigma(\alpha g)_i - \rho(\alpha f)_i - \alpha_i\sigma\rho)
$$

For party $\mathcal{P}_1:$

$$
\langle 0 \rangle = (tc_1 -th_1- \sigma g_1 - \rho f_1 - \sigma\rho, t(\alpha c)_1 - (\alpha h)_1- \sigma(\alpha g)_1 - \rho(\alpha f)_1 - \alpha_1\sigma\rho)
$$

Then $(tc_1 - h_1 - \sigma g_1 - \rho f_1 - \sigma\rho) + \sum_{i\neq 1}\big( tc_i - h_i -\sigma g_i - \rho f_i\big)$:

$$
\begin{align*}
&= tc - h -\sigma g - \rho f - \sigma \rho \\
&= tc - h - (ta - f)g - (b - g)f - (ta - f)(b - g) \\
&= tc - h -tag +fg -bf + gf -tab + tag +bf - gf \\
&= t(c - ab) + (gf - h) \\
&= 0
\end{align*}
$$

Parties compute their shares and partially open them. They abort if the shares do not add up to $0$.

Note that the random value $\color{darkturquoise} \llbracket t \rrbracket$ prevents a malicious party from adding a random error $e$ to one of the triple shares $c_i$ and subtracting the same value from $h_i$. In fact, any party can only guess the correct error $e$ to add such that the above still passes with probability $\frac{1}{p^k}$.


<aside class="callout">
<h3>
Opening Random Values (Extended Shares)
</h3>
</aside>


The above requires securely opening a random value distributed across all the parties. In order to do so, we define the following **extended share notation** for $\mathcal{P}_i$:

$$
\color{darkturquoise}
\llbracket r \rrbracket = \bigg(r_i, \beta_i, \big( (r \beta)_i^1, (r \beta)_i^2, \dots, (r \beta)_i^n \big) \bigg)
$$

These shares are defined such that:

$$
\sum_{i}r_i = r, \\
\sum_{i}(r \beta)_i^j = r \beta_i.
$$

When the parties want to open $\color{darkturquoise} r$, all parties $\mathcal{P}_{i' \neq i}$ send to $\mathcal{P}_i$ their share $r_{i'}$ as well as the relevant MAC share $(r\beta)_{i'}^i$. Then each party can verify the two summations above. Note that opening a random value is expensive; it requires $O(n^2)$ storage and $O(n^2)$ communication payload for $n$ parties.

<aside class="callout">
<h3>
Introducing Inputs
</h3>
</aside>


We now describe how $\mathcal{P}_i$ can securely share a value $x$ which only they know. First, we assume that the dealer has distributed an extended share $\color{darkturquoise} 
\llbracket r \rrbracket$ with all parties, along with its classic share representation $\color{hotpink}\langle r \rangle$. 

Next, we have all other parties $\mathcal{P}_{i' \neq i}$ send their shares $r_{i'}, (\beta \cdot r)_{i'}^i$ to $\mathcal{P}_i$. Party $\mathcal{P}_i$ computes and checks the following (recall that party $i$ has its own MAC key $\beta^i$ for $r$, as well as a share of every party’s MAC for $r$, $(\beta \cdot r)_i^{j}$):

$$
r \overset{\text{Assign}}{=} r_i + \sum_{i'} r_{i'} \quad \text{(Reconstruct $r$ from shares)}\\

\beta_i \cdot r \overset{?}{=} (\beta \cdot r)_i^i + \sum_{i'} (\beta \cdot r)^{i}_{i'} \quad \text{(Check $i$th party's MAC on $r$)}
$$

In particular, $\mathcal{P}_i$ is now sure that the $r$ which it received is indeed the one which was shared across all parties during the preprocessing phase (since the MAC check with respect to $\beta_i$ passed). 

$\mathcal{P}_i$ then computes and **broadcasts** $(x - r)$ to all other parties. We define broadcasting in a future section. The parties collectively compute $x_j \overset{\text{Assign}}{=} (x - r) + r_j$ securely (by invoking the above “add constant” functionality, using its share $\color{hotpink} \langle r \rangle$). 

<aside class="callout">
<h3>
Commitments
</h3>
</aside>

We describe a secure, albeit expensive, way in which a party $\mathcal{P}_i$ can *commit* to a value and *open* it later which satisfies our usual hiding and binding requirements. Note that this sub-routine is only used *once* in the entire protocol, which is at the very end (i.e. when we are batch-checking all of the partial openings at once).

<aside class="callout">
<h3>
Commit Phase
</h3>
</aside>

Let’s assume that $\mathcal{P}_i$ wishes to commit to a value $x$. The protocol is very similar to that of the “introducing inputs” protocol, where we assume that during the preprocessing step, the dealer has already computed and distributed an extended share of randomness $\color{darkturquoise} 
\llbracket r \rrbracket$ to the parties. 

First, as in the “introducing inputs” protocol, the parties collectively open $r$ to $\mathcal{P}_i$, who checks the validity of the opening against its MAC key $\beta_i$. Next, $\mathcal{P}_i$ *broadcasts* (see Broadcasting section below) the value $(x - r)$ to all other parties. This concludes the *commit* phase.

<aside class="callout">
<h3>
Open Phase
</h3>
</aside>

During the *open* phase, $\mathcal{P}_i$ first broadcasts the claimed value for $x$, which we denote here as $\tilde{x}$. All parties then open $r$ to each other by repeatedly (in parallel) invoking the extended share opening protocol and checking against each party’s own MAC key $\beta^j$.

Each party now securely knows $r$ in the clear. They all check that $\tilde{x} \overset{?}{=} (x - r) + r$, and abort otherwise.

<aside class="callout">
<h3>
RLC MAC Check
</h3>
</aside>

Over the course of evaluating a circuit, the parties keep track of all partially opened values to verify against their MAC at the end. Only if all partially opened values are authenticated, the parties reveal the output of the circuit $y$.

<aside class="callout">
<h3>
Checking Partially Opened Values
</h3>
</aside>

Let all partially opened values throughout the course of evaluating a circuit be $a_1, \dots, a_T$. Each party $\mathcal{P}_i$ has the shares $\color{hotpink}
\langle a_j \rangle$, as well as the opened values $a_1, \dots, a_T$.

1. The parties first open and authenticate a random value $\color{darkturquoise} \llbracket e \rrbracket$.
2. Each $\mathcal{P}_i$ can then independently compute the following sum: $a = \sum_{i=1}^Te^ia_i$.
3. Each $\mathcal{P}_i$ commits to the following value: $\gamma_i = \sum_{j = 1}^Te^j(\alpha a_j)_i$.
4. The parties then open and authenticate the global MAC key $\color{forestgreen} \llbracket \alpha \rrbracket$.
5. Now, the parties open each of the commitments $\gamma_1, \gamma_2, \dots, \gamma_n$.
6. The parties can check whether $\alpha a = \sum_{i = 1}^n\gamma_i$.

We can expand the final check: 

$$
\begin{align*}
\sum_i \gamma_i &= \sum_{i = 1}^n \sum_{j = 1}^T e^j(\alpha a_j)_i \\
&= \sum_{j = 1}^Te^j(\alpha a_j) \\
&= \alpha \sum_{j = 1}^Te^j(a_j) \\
&= \alpha a.
\end{align*}
$$


<aside class="callout">
<h3>
Revealing Circuit Output 
</h3>
</aside>

Revealing circuit outputs is done simultaneously with the RLC MAC check. Parties $\mathcal{P}_i$ have shares of the output $y$: $\color{hotpink} (y_i, (\alpha y)_i)$. At step 3 of the above, each $\mathcal{P}_i$ additionally commits to $y_i$ and $(\alpha y)_i$.

Now that the parties know the global MAC key $\color{forestgreen} \alpha$, if all partial openings are verified in step 6, the parties open the commitments and check that:

$$
\sum_{i=1}^n(\alpha y)_i = \alpha y.
$$

<aside class="callout">
<h3>
Putting Things Together
</h3>
</aside>

The subprotocols described above come together in the following way:

<aside class="callout">
<h3>
Pre-processing Information
</h3>
</aside>

We assume the parties $\mathcal{P}_i$ start with:

- $\color{hotpink} \langle r_k \rangle \color{default}, \color{darkturquoise} \llbracket r_k \rrbracket$ for each input $x_k$ to be distributed
- $\color{darkturquoise} \llbracket e \rrbracket$ for the RLC MAC check
- $\color{darkturquoise} \llbracket t \rrbracket$ to authenticate Beaver triples
- $\color{forestgreen} \llbracket \alpha \rrbracket$ for the share of the MAC.

Parties start by authenticating all available Beaver triples in parallel using $\color{darkturquoise} \llbracket t \rrbracket$, and the appropriate parties distribute their inputs using the pairs $\color{hotpink} \langle r_k \rangle \color{default}, \color{darkturquoise} \llbracket r_k \rrbracket$.

<aside class="callout">
<h3>
Circuit Evaluation
</h3>
</aside>

Parties evaluate the circuit, locally evaluating linear operations and invoking the multiplication protocol for any necessary multiplications.

Parties keep track of any partially opened values $a_j$ in the process, and end with shares of the output $\color{hotpink} \langle y \rangle$.

<aside class="callout">
<h3>
MAC Check + Revealing Outputs
</h3>
</aside>

At the end, the parties check all partially opened values $a_1, \dots, a_T$ as described above using $\color{darkturquoise} \llbracket e \rrbracket$ and $\color{forestgreen} \llbracket \alpha \rrbracket$, while simultaneously committing to its shares of the output values. If all partially opened values are authenticated, parties open the commitments to the output and authenticate.

<aside class="callout">
<h3>
Broadcasting
</h3>
</aside>

There are a few places within the protocol where a single or multiple parties must send the same value to all other parties:

- During a partial open (of the value $x$, for example), a single party receives all the shares $x_j$, reconstructs $x \overset{\text{Assign}}{=} \sum_j x_j$, and sends $x$ to all parties.
- During the “introducing inputs” protocol, $\mathcal{P}_i$ must send the blinded value $(x - r)$ to all other parties. Note that this is also the case for the commit phase of the commitment protocol described above.

If that single party were to (maliciously) send different values to different parties, they could cheat and affect the output of the computation without being caught (since public values don’t have MACs associated with them and are assumed to be known *consistently* by all parties). 

We assume that $\mathcal{P}_i$ wishes to broadcast a public value $x$ to all other parties. The simplest way is for $\mathcal{P}_i$ to send $x$ to all other parties, which requires $O(n)$ communication for $n$ parties. However, this protocol is vulnerable to precisely the above attack, where $\mathcal{P}_i$ sends $x$ to one party and $x' \neq x$ to another, violating the invariant that all parties know the *same* public value.

<aside class="callout">
<h3>
Taking advantage of hash functions
</h3>
</aside>

Assume the parties have access to a cryptographic hash function $h$ (in the paper, they suggest using a $\epsilon$-almost universal hash family but we will just assume something stronger for simplicity). 

Additionally, assume that in the protocol there was a sequence of values $x_1, ..., x_k$ which were broadcast to all parties by some subset of the parties. The parties wish to batch check that all of them received the same $x_1, ..., x_k$ values, and do so as follows:

- Each party computes $h(x_1, ..., x_k)$ on the values $x_1, ..., x_k$ which they received from the earlier broadcasting steps.
- Each party sends $h(x_1, ..., x_k)$ to all the other parties (note that this is $O(n^2)$ total communication, since each party must send their hash value to the $n - 1$ other parties), and checks that all of the hashes which they received are equivalent.

The total communication per broadcast value is thus $O(n^2 / k)$. If we broadcast once every $n$ values, we get an amortized communication cost of $O(n)$ per broadcast value.
