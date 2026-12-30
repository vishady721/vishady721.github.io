
---
title: "Spartan"
tags: ["Proof Systems"]
---

# Spartan

### ([Paper](https://eprint.iacr.org/2019/550.pdf))

## Encoding R1CS instances as low-degree polynomials

An **R1CS instance** is a tuple $(\mathbb{F}, A, B, C, io, m, n)$ where $A, B, C \in \mathbb{F}^{m \times m}$, $io$ is the public input/output, $m \geq |io| + 1$, and there are at most $n$ non-zero entries in the matrix.

This instance is **satisfiable** if $\exists$ a witness $w \in \mathbb{F}^{m - |io| - 1}$ such that $(A \cdot z) \circ (B \cdot z) = (C \cdot z)$ where $\circ$ is element-wise product and $z = (io, 1, w)$ (a vector that concatenates all the elements in the tuple). 

Then define the following function:

$$
\texttt{Sat}_{\text{R1CS}}(\mathbb{X, w})= 
\begin{cases}
    1,& \text{if } (A \cdot (io, 1, w) \circ B \cdot (io, 1, w) = C \cdot (io, 1, w))\\
    0,              & \text{otherwise}
\end{cases}

$$

where $\mathbb{X}$ is an R1CS instance and $w$ is a witness for this instance.

**Theorem 4.1.** For any R1CS instance *$\mathbb{X} = (\mathbb{F}, A, B, C, io, m, n)$* there exists a degree-3 log *$m$*-variate polynomial *$\mathcal{G}$* such that *$\sum_{x \in \{0, 1\}^{\log{m}}}\mathcal{G}(x) = 0$* if and only if there exists a witness *$w$* such that *$\texttt{Sat}_{\text{R1CS}}(\mathbb{X}, w) = 1$* (except for some soundness error that is negligible in *$\lambda$* under the assumption that *$|\mathbb{F}|$* is exponential in *$\lambda$* and *$m = O(\lambda)$*).

In other words, for every R1CS instance that is satisfiable with a witness $w$, we can construct a low-degree polynomial $\mathcal{G}$ such that the sum of $\mathcal{G}$ evaluated over all boolean strings of length $\log{m}$ = 0, and this will not be 0 otherwise.

**Construction of $\mathcal{G}$:**

Let us define the following function:

$$
F_{io}(x) = \left( \sum_{y \in \{0, 1\}^s}{A(x, y) \cdot Z(y)} \right) \circ \left(\sum_{y \in \{0, 1\}^s}{B(x, y) \cdot Z(y)}\right) - \sum_{y \in \{0, 1\}^s}{C(x, y) \cdot Z(y)}
$$

where $s = \lceil \log{m} \rceil$ and $Z = (io, 1, w)$. Therefore $Z(k)$ is the $k$th index of the vector $Z$. Similarly, $A(x, y)$ is the entry $A_{x,y}$.

Consider the low-degree extension of $F_{io}$, 

$$
{{F}_{ext}}_{io}(x) = \left( \sum_{y \in \{0, 1\}^s}{\tilde{A}(x, y) \cdot \tilde{Z}(y)} \right) \circ \left(\sum_{y \in \{0, 1\}^s}{\tilde{B}(x, y) \cdot \tilde{Z}(y)}\right) - \sum_{y \in \{0, 1\}^s}{\tilde{C}(x, y) \cdot \tilde{Z}(y)}
$$

Then, $\forall x \in \{0, 1\}^s, \quad {{F}_{ext}}_{io}(x) = 0$ if and only if $\texttt{Sat}_{\text{R1CS}}(\mathbb{X}, w) = 1$.

We want to be able to verify this statement using the sumcheck protocol. We can’t directly use ${{F}_{ext}}_{io}$ because this only verifies the sum of everything is 0, and not each individual term. Instead define 

$$
\widetilde{Q}_{io}(t) = \sum_{x \in \{0, 1\}^s}{{{F}_{ext}}_{io}(x) \cdot \tilde{eq}(t, x)}.
$$

Then $\widetilde{Q}$ must be zero at every point so it is enough to check if $\widetilde{Q}(\tau) = 0$ for $\tau$ sampled randomly from $\mathbb{F}^s$. Define $\mathcal{G}_{io, \tau}(x) = {{F}_{ext}}_{io}(x)\cdot \tilde{eq}(\tau, x)$. Then the proof of theorem 4.1 follows with the soundness bound coming from the Schwartz-Zippel lemma.

### Interactive protocol to verify R1CS satisfiability

We want to use the sumcheck protocol to verify that $\sum_{x \in \{0, 1\}^s}{\mathcal{G}_{io, \tau}(x) = 0}$. This gets reduced to a claim on $\mathcal{G}_{io, \tau}(r_x)$ on the last round, which is:

$$
\tilde{F}_{io}(r_x) = \left( \sum_{y \in \{0, 1\}^s}{\tilde{A}(r_x, y) \cdot \tilde{Z}(y)} \right) \cdot \left(\sum_{y \in \{0, 1\}^s}{\tilde{B}(r_x, y) \cdot \tilde{Z}(y)}\right) - \sum_{y \in \{0, 1\}^s}{\tilde{C}(r_x, y) \cdot \tilde{Z}(y)}
$$

Define the following:

$$
\bar{A}(r_x) = \sum_{y \in \{0, 1\}^s}{\tilde{A}(r_x, y) \cdot \tilde{Z}(y)} \\
\bar{B}(r_x) = \sum_{y \in \{0, 1\}^s}{\tilde{B}(r_x, y) \cdot \tilde{Z}(y)} \\
\bar{C}(r_x) = \sum_{y \in \{0, 1\}^s}{\tilde{C}(r_x, y) \cdot \tilde{Z}(y)} 
$$

Then the prover is actually making three separate claims on $\bar{A}, \bar{B}, \bar{C}$—call these $v_a, v_b, v_c$. This is similar to two layers of GKR, where the prover and verifier can either perform three separate sumcheck protocols on each of these claims, or we can aggregate these claims and do one more round of sumcheck to verify these instances.

## Spark PCS preliminaries 

In general, SPARK is a compiler that can transform a pcs for dense MLEs into one that can handle sparse MLEs more efficiently.

**Naive protocol:**

Using the same variables as above, let $M$ be one of $A, B, C$ and let $s = \log{m}$. Then there are $2s$ rounds of sumcheck for the claim on $\tilde{M}(r)$ where $\tilde{M}(r) = \sum_{i \in \{0, 1\}^\mu ::M(i) \neq 0}{M(i) \cdot \tilde{eq}(i, r)}$. We know that $M(i) \neq 0$ for at most $n$ terms from the definition of $n$ above. Then $\tilde{M}$ is sparse and the witness is $n$ tuples of the form $(i, M(i))$ for the values where $M(i) \neq 0$. Then we can encode these tuples as an MLE $\mathcal{D}$ where the dense representation of $\mathcal{D}$ encodes the tuples $(i, M(i))$. There are therefore $\log{(n \cdot (\mu + 1))}$ variables in $\mathcal{D}$.

The paper introduces a naive circuit where the prover, in a $\log{\mu}$-depth circuit first does a “bits are binary” circuit on the first $\mu$ elements of the $n$ tuples (i.e. the $i$ in $(i, M(i))$ must be a binary string). Then, $v = \tilde{M}(r)$ is computed. This is a data-parallel circuit with $n$ copies. In the polynomial commitment step, the prover commits to $\mathcal{D}$ instead of the sparse polynomial $\tilde{M}$. However in the paper, the underlying polynomial commitment scheme is black-boxed as the Hyrax polynomial commitment scheme and the overall slowdown comes from having to prove evaluations of $\mathcal{D}$, which has $\log{(n \cdot (\mu + 1))}$ variables. 

**Improvement:**

We want to be able to prove evaluations of $\tilde{M}$ in a time that is linear in $n$, or the number of nonzero entries. Spark attempts to do this by encoding $\tilde{M}$ differently along with some auxiliary info: let us represent $\tilde{M}$ as $n$ tuples of the form $(i, j, M(i, j))$ where each tuple is now 3 elements of $\mathbb{F}$ where $M(i, j) \neq 0$ rather than $\mu$ elements in $\{0, 1\}$ and one field element (which was the encoding above). We pack the $s$ bits in $i$ and $j$ into a single element of $\mathbb{F}$ using a binary recomposition (which is possible because $\log{|\mathbb{F}|} > s$). Let there be three vectors, $row, col ,val$ which encode the $n$ tuples such that:

- $row(k) = i$
- $col(k) = j$
- $val(k) = M(i,j)$

**(a) Evaluating a multilinear polynomial of sparsity** $m$

The dense representation of a sparse multilinear polynomial essentially involves all of the terms $\tilde{eq}(x, e)$ that are nonzero—the paper refers to these as the *Lagrange basis polynomials*. There are $n$ such terms due to the sparsity of the polynomial. Let the basis polynomial have $\log{N}$ variables, such that $n^c = N$. Naively, evaluating this dense representation at some random point $r$ would take $O(n\log{N})$ time because we evaluate $n$ such $\log{N}$-variate lagrange basis polynomials. 

However we can achieve $O(n \cdot c)$ runtime by decomposing $r$ into $c$ blocks of size $\log{n}$. In other words, $r = (r_1, \dots, r_c) \in (\mathbb{F}^{\log{n}})^c$. We can also decompose each of the Lagrange basis polynomials into $c$ smaller Lagrange basis polynomials, each of $\log{n}$ variables. Then we can evaluate each of these at the respective block of $r$, $r_i$ in total $O(c \cdot n)$ time and store all of the results in a write-once memory $W$. Given this, computing the evaluation of the multilinear polynomial involves:

- Performing $c$ lookups into memory $W$ (for each block of $r$)
- Multiplying the results together 

This is where* offline memory checking* comes in—in order to prove the read-write consistency of the execution of the above algorithm.

**(b) Applying Spark to matrices** $M$

$$
\tilde{M}(r_x, r_y) = \sum_{(i, j) \in \{0, 1\}^{\log{n}} : M(i, j) \neq 0}{M(i, j)\cdot \tilde{eq}(i, r_x) \cdot \tilde{eq}(j, r_y)}
$$

This is reminiscent of splitting a single random point $r$ into two blocks, $r_x, r_y$—so the $c$ above is $= 2$. For the sake of notation, let $E_{r_x}$ ($E_{r_y}$) be the oracle returning the memory read for the Lagrange basis polynomial evaluated at  $r_x$ ($r_y$).

An initial polynomial IOP might look like this:

1. $\mathcal{P}$ sends $\mathcal{V}$ two $\log{n}$-variate MLEs, $E_{r_x}$ and $E_{r_y}$ as oracles in addition to the claim on $M(r_x, r_y)$, $v$.
2. $\mathcal{V}$ and $\mathcal{P}$ run sumcheck on the sum $\sum_{k \in \{0, 1\}^{\log{n}}}{val(k) \cdot E_{r_x}(k) \cdot E_{r_y}(k)} = v$ and end up with three final claims: 
	1. $val(r_z)$ = $v_{val}$
	2. $E_{r_x}(r_z) = v_{E_{r_x}}$
	3. $E_{r_y}(r_z) = v_{E_{r_y}}$
3. $\mathcal{V}$ checks the claims using the oracle query to the above.

Obviously, the prover can send random values for $E_{r_x}, E_{r_y}$ so $\mathcal{V}$ needs to provide an extra check that:

- $E_{r_x}(k) = \tilde{eq}(row(k), r_x)$
- $E_{r_y}(k) = \tilde{eq}(col(k), r_y)$

This is done using offline memory checking.

**(c) Offline memory checking**

Let $M$ be the size of the memory.

- Initialize a set $RS$ which symbolizes a set of read operations on memory as the empty set $\{\}$
- Initialize a set $WS$ which symbolizes a set of write operations on memory as $\{\forall i \in [0, M]: (i, v_i, 0)\}$, where $v_i$ is the value written to address $i$ at timestamp 0.
- Then for each read operation, the updates to $RS$ and $WS$ are as follows:
	- when reading address $a$ at timestamp $t$ which has value $v$, $RS \leftarrow RS \cup \{(a, v, t)\}$
	- store $(v, t+1)$ at address $a$ because we just increased the timestamp after reading
	- $WS \leftarrow WS \cup \{(a, v, t+1)\}$

Then, $RS$ *must* be a subset of $WS$ at the end of the protocol if and only if the untrusted memory returns the correct value after the reads, and writes the correct values after updating the timestamps. The forward direction is pretty obvious (if the memory returns all the correct values, clearly $RS$ is a subset of $WS$). The reverse direction is a little more involved—intuitively, this is because if the memory returns the wrong address at $a$, let’s say $v'$ instead of $v$, this means that $RS$ appends $(i, v', t)$ to its set. For $RS$ to be a subset of $WS$, $(i, v', t)$ must exist in $WS$. We assume that $WS$ was not initialized to have $v'$, so the only way this is possible is if there was a read operation that returned $(i, v', t-1)$. We repeat the statement — this implies that $(i, v', t-2)$ must be in $RS$ as well. However if $(i, v', 0)$ is in $RS$, it must also be in $WS$, but we assume $v'$ was not written in the initialization phase, so this is a contradiction.

**(d) Using memory checking for evaluation proof**

Let $(\text{read\_ts}_{\text{row}}, \text{read\_ts}_{\text{col}})$ be two multilinear polynomials representing the count that would be returned by untrusted memory if it were honest during the $k$th read operation (for rows and columns) and $(\text{final\_cts}_\text{row}, \text{final\_cts}_\text{col})$ represent the final count stored at each memory address. It is then easy to see that $(\text{write\_cts}_{\text{row}}, \text{write\_cts}_{\text{col}}) = (\text{read\_ts}_{\text{row}} + 1, \text{read\_ts}_{\text{col}} + 1)$. Additionally, with these encodings, if the memory were correctly returning and writing the values in each address the following must be true:

$$
\begin{align*}
\bullet & \quad WS = \{(i, \tilde{eq}(i, r_x), 0) : i \in \{0, 1\}^{\log{n}}\} \\ & \quad \cup \{(row(k), E_{r_x}(k), \text{write\_cts}_{\text{row}}(k)) : k \in \{0, 1\}^{\log{n}}\}  \\
\bullet & \quad RS = \{(row(k), E_{r_x}(k), \text{read\_ts}_{\text{row}}(k)) : k \in \{0, 1\}^{\log{n}}\} \\
\bullet & \quad S = \{(i, \tilde{eq}(i, r_x), \text{final\_cts}_{\text{row}}(i)) : i \in \{0, 1\}^{\log{M}}\}
\end{align*}
$$

And similarly $WS', RS', S'$ for the $\text{col}$ arguments. Now we reduce the above claims to simply checking that $WS = RS \cup S$ using a multiset argument.

**(e) Hash-based multiset check**

Define the following hash functions:

$$
\mathcal{H}_{\tau, \gamma}(A) = \prod_{(a, v, t) \in A}{(h_\gamma(a, v, t) - \tau)} \\
h_\gamma(a, v, t) = a \cdot \gamma^2 + v \cdot \gamma + t
$$

Then for completeness we can prove that if $A = B, \mathcal{H}_{\tau, \gamma}(A) = \mathcal{H}_{\tau, \gamma}(B)$ with probability 1 over randomly chosen $\tau, \gamma \in \mathbb{F}$ and for soundness if $A \neq B, \mathcal{H}_{\tau, \gamma}(A) = \mathcal{H}_{\tau, \gamma}(B)$ with probability $\leq O(|A| + |B|)/|\mathbb{F}|)$.

## Tying everything together into a commitment scheme

$\mathcal{P}$ commits to three $(\log{n})$-variate MLEs, $row, col, val$.

### Phase 1

We want to show that $D(r_x, r_y) = \sum_{k \in \{0, 1\}^{\log{m}}}{val(k) \cdot E_{r_x}(k) \cdot E_{r_y}(k)}$ assuming that $E_{r_x}, E_{r_y}$ are computed correctly (as defined above using the $\tilde{eq}$ MLEs). We first reduce this statement using the sumcheck protocol.

1. $\mathcal{P} \rightarrow \mathcal{V}$: $E_{r_x}, E_{r_y}, \text{read\_ts}_\text{row}, \text{read\_ts}_\text{col}$ which are all $\log{n}$-variate, and $\text{final\_cts}_{\text{row}}, \text{final\_cts}_{\text{col}}$ which are $\log{M}$-variate. 
2. $\mathcal{V} \leftrightarrow \mathcal{P}$: perform sumcheck protocol to reduce the above to the claims:
	1. $val(r_z)$ = $v_{val}$
	2. $E_{r_x}(r_z) = v_{E_{r_x}}$
	3. $E_{r_y}(r_z) = v_{E_{r_y}}$
3. $\mathcal{V}$: perform oracle query on the above claims to check whether it is computed correctly.

### Phase 2

Now we have moved on to check whether $E_{r_x}$ was given correctly by $\mathcal{P}$ because $\mathcal{P}$ could totally cheat and send random values for $E_{r_x}$!

1. $\mathcal{V} \rightarrow \mathcal{P}$: $\tau, \gamma \in_R \mathbb{F}$.
2. $\mathcal{V} \leftrightarrow \mathcal{P}$: Perform sumcheck to see if $\mathcal{H}_{\tau, \gamma}(WS) = \mathcal{H}_{\tau, \gamma}(RS) \cdot \mathcal{H}_{\tau, \gamma}(S)$ as defined above. With $r_n \in \mathbb{F}^{\log{n}}, r_M \in \mathbb{F}^{\log{M}}$, this is reduced to the following claims:
	1. $\tilde{eq}(r_M, r_x) = v_{eq}$
	2. $E_{r_x}(r_n) = v_{E_{r_x}}$
	3. $row(r_n) = v_{row}$
	4. $\text{read\_ts}_{\text{row}}(r_n) = v_{\text{read\_ts}_{\text{row}}}$ 
	5. $\text{final\_cts}_{\text{row}}(r_M) = v_{\text{final\_cts}_{\text{row}}}$ 
3. $\mathcal{V}$: directly computes the first equality, does oracle queries for the rest.

### Phase 3

Analogous to phase 2, except with the column auxiliaries.

**Note**

If you notice phase 2 step 2.a, $\mathcal{V}$ just computes the $\tilde{eq}$ MLE for $r_M$ and $r_x$ (analogously $r_y$), so **we don’t need to “trust” correct initialization of the memory**—the verifier just performs the evaluation itself to verify that it was done correctly.
