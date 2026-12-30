
---
title: "Hyrax PCS"
tags: ["Polynomial Commitment Schemes"]
---

# Hyrax PCS
### ([Paper](https://eprint.iacr.org/2017/1132.pdf))

## (a) Intro

Let $\chi_{b_k}(r_k) = r_kb_k + (1-r_k)(1-b_k)$, and $\chi_b = \prod_{k}\chi_{b_k}(r_k)$. Then, if a prover $\mathcal{P}$ wants to commit to the evaluation of an MLE $\omega = \tilde{w}(r_1, r_2, \dots, r_\ell)$, this is the same as computing the dot product of $w_0, w_1, \dots, w_{2^\ell - 1}$ with $\chi_{0}, \chi_1, \dots, \chi_{2^{\ell} - 1}$ where $w$ is the witness that $\tilde{w}$ is the MLE of. Below are two ways to verify the commitment to $\tilde{w}(r_0, r_1, \dots, r_n)$.

## (b) Interactive “proof of dot product” protocol 

Naively, the prover can commit to the witness, and the prover and verifier can perform a “proof of dot product” (described below) over the commitments to $w$ and $\omega$, and the public vector $\chi = (\chi_0, \dots \chi_{2^\ell - 1})$ to verify the commitment to $\tilde{w}(r_0, r_1, \dots, r_n)$. This doesn’t really save any communication costs, as the number of messages sent is proportional to the size of the witness ($O(|w|)$). Instead we can use a matrix commitment to reduce the communication cost to $O(\sqrt{|w|}) = O(2^{\ell/2})$ .

### Protocol

The prover wishes to prove that $y \in \mathbb{Z}_{q_\mathcal{G}}$, a scalar, is the result of $\langle \vec{x}, \vec{a} \rangle$, where $\vec{x}, \vec{a} \in \mathbb{Z}_{q_\mathcal{G}}^n$. $\mathcal{V}$ does not know $\vec{x}$. Let $\tau$ ($\xi$) be the Pedersen (vector) commitments to $y$ ($\vec{x}$). Given these as inputs and the public $\vec{a}$, the verifier $\mathcal{V}$ should be able to verify that $y = \langle \vec{x}, \vec{a} \rangle$.

1. $\mathcal{P}$ samples a vector $\vec{d} \in \mathbb{Z}_{q_{\mathcal{G}}}^n$ and computes the Pedersen and Pedersen vector commitments to $\langle \vec{a}, \vec{d} \rangle$ and $\vec{d}$. Call these $\beta, \delta$ respectively. $\mathcal{P}$ sends these commitments over to $\mathcal{V}$. 
2. $\mathcal{V}$ samples a random challenge $c \in \mathbb{Z}_{q_\mathcal{G}}$ and sends it over to $\mathcal{P}$.
3. Let $r_{\delta}, r_\xi$ be the random values used to compute the Pedersen vector commitments to $\vec{d}$  and $\vec{x}$ respectively, and $r_\beta, r_\tau$ be the random values used to compute the Pedersen commitments to $\langle \vec{a}, \vec{d} \rangle$ and $\langle \vec{a}, \vec{x} \rangle$ respectively. $\mathcal{P}$ is aware of these values, so $\mathcal{P}$ can compute:
	1. $\vec{z} \leftarrow c \cdot \vec{x} + \vec{d}$,
	2. $z_\delta \leftarrow c \cdot r_\xi + r_\delta$,
	3. $z_\beta \leftarrow c \cdot r_\tau + r_\beta$
	and send $\vec{z}, z_\delta, z_\beta$ over to $\mathcal{V}$.
4. $\mathcal{V}$ checks that:
	4. $\xi^c \odot \delta$ is the Pedersen vector commitment to $\vec{z}$ given the random challenge $z_\delta$,
	5. $\tau^c \odot \beta$ is the Pedersen commitment to $\langle \vec{z}, \vec{a} \rangle$ given the random challenge $z_\beta$.

### Correctness intuition

Essentially at the end of the protocol, through the exponent of the commitments, $\mathcal{V}$ is convinced that $c \cdot \vec{x} + \vec{d} = \vec{z}$ and that $\langle \vec{z}, \vec{a} \rangle = c \cdot y + \langle \vec{d} ,\vec{a} \rangle$. 

These must hold true by (a) the definition of $\vec{z}$, and (b) the linearity of dot product: 

$$
\langle \vec{z}, \vec{a} \rangle = \langle c \cdot \vec{x} + \vec{d}, \vec{a} \rangle = c \cdot \langle \vec{x}, \vec{a} \rangle + \langle \vec{d}, \vec{a} \rangle = c \cdot y + \langle \vec{d}, \vec{a} \rangle.
$$

A cheating prover would attempt to lie about $y$, but the verifier would catch this in **4.b** because the above relation would not hold. If the verifier is honest, this protocol also remains zero knowledge because the verifier is only working with the prover’s commitments. A malicious verifier could probably choose $c$ instead of sampling it randomly to reveal information about $\vec{x}$.

## (c) Square root improvement

Instead of viewing the witness $w$ as one full vector, we can rewrite it as a $2^{\ell/2} \times 2^{\ell/2}$ matrix, $T$. The paper does this in *column major* so that this can be exploited in the matrix commitment scheme. In other words, $T_{i, j} = w_{i + 2^{\ell/2} \cdot j}$. Define the following:

$$
\begin{align*}
\check{\chi}_b = \prod_{k = 1}^{\ell/2}{\chi_{b_k}(r_k)} &\quad \quad& \hat{\chi}_b = \prod_{k = \ell/2 + 1}^{\ell}{\chi_{b_k}(r_k)} \\ \\
\vec{L} = (\check{\chi}_0, \check{\chi}_1, \dots, \check{\chi}_{2^{\ell/2} \cdot {(2^{\ell/2} - 1)}}) &\quad \quad & \vec{R} = (\hat{\chi}_0, \hat{\chi}_1, \dots, \hat{\chi}_{2^{\ell/2} \cdot {(2^{\ell/2} - 1)}})
\end{align*}
$$

In other words, $\vec{L}$ is a vector representing the characteristic of the most significant half of bits, and $\vec{R}$ represents the characteristic of the least significant half of the bits. Then it is true that 

$$
\vec{L} \cdot T \cdot \vec{R}^\top = \sum_{k = 0}^{2^\ell - 1}w_k \chi_k = \tilde{w}(r_1, \dots, r_\ell).
$$

### Interactive protocol

1. $\mathcal{P}$ commits to the rows of $T$ and sends these vector Pedersen commitments, $\vec{T}_k$ to $\mathcal{V}$. 
2. $\mathcal{V}$ computes $\vec{L}$ on its own. Then, for each $\vec{T}_k$, $\mathcal{V}$ exponentiates each element to the power $\check{\chi}_{k+1}$ for each $k$ from $0$ to $2^{\ell/2} - 1$. This is equivalent to the commitment of $L \cdot T = T'$.
3. $\mathcal{P}$ sends $\mathcal{V}$ the commitment to $\tilde{w}(r_1, \dots, r_{\ell}) = \omega$.
4. This reduces to both $\mathcal{P}$ and $\mathcal{V}$ performing a proof of dot product with the commitment $T', \omega,$ and the public vector $\vec{R}$. 

Because in this case $T'$ only has $2^{\ell/2}$ elements, this reduces the communication costs by a square root factor.
