package com.green.mind.filter;

import lombok.RequiredArgsConstructor;
import org.springframework.core.Ordered;
import org.springframework.http.HttpCookie;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import org.springframework.security.core.context.SecurityContextImpl;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

import com.green.mind.service.JwtService;

@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter implements WebFilter, Ordered {

    private final JwtService jwtService;
    private static final String COOKIE_NAME = "jwt";

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        HttpCookie jwtCookie = exchange.getRequest().getCookies().getFirst(COOKIE_NAME);

        if (jwtCookie == null) {
            // no JWT → strip any incoming X-User-Email headers
            ServerHttpRequest cleanedRequest = exchange.getRequest().mutate()
                    .headers(httpHeaders -> httpHeaders.remove("X-User-Email"))
                    .build();
            return chain.filter(exchange.mutate().request(cleanedRequest).build());
        }

        String token = jwtCookie.getValue();
        if (!jwtService.validateToken(token)) {
            // invalid JWT → also strip spoofed headers
            ServerHttpRequest cleanedRequest = exchange.getRequest().mutate()
                    .headers(httpHeaders -> httpHeaders.remove("X-User-Email"))
                    .build();
            return chain.filter(exchange.mutate().request(cleanedRequest).build());
        }

        UserDetails user = jwtService.extractUserDetails(token);

        UsernamePasswordAuthenticationToken auth =
                new UsernamePasswordAuthenticationToken(user.getUsername(), null, null);

        SecurityContextImpl context = new SecurityContextImpl(auth);

        // strip old headers + inject trusted one
        ServerHttpRequest mutatedRequest = exchange.getRequest().mutate()
                .headers(httpHeaders -> httpHeaders.remove("X-User-Email"))
                .headers(httpHeaders -> httpHeaders.remove("X-User-Id"))
                .header("X-User-Email", user.getUsername())
                .header("X-User-Id", String.valueOf(jwtService.extractId(token)))
                .build();

        return chain.filter(exchange.mutate().request(mutatedRequest).build())
                .contextWrite(ReactiveSecurityContextHolder.withSecurityContext(Mono.just(context)));
    }

    @Override
    public int getOrder() {
        return -100; // run early (before other filters)
    }
}
