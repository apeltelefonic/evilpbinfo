#include <cstdio>
long long p(long long n){if(n==0)return 1;long long d=n%10;return (d?d:1)*p(n/10);}
int main(){int q;scanf("%d",&q);while(q--){long long n;scanf("%lld",&n);printf("%lld ",p(n));}puts("");}
