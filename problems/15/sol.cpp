#include <cstdio>
int main(){ long long n; scanf("%lld",&n); long long mx=n; int p=0; while(n!=1){ n = n%2 ? 3*n+1 : n/2; if(n>mx) mx=n; p++; } printf("%d %lld\n",p,mx); }
