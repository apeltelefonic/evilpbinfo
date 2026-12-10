#include <cstdio>
int main(){const long long M=1000000007,INV6=166666668;long long n;scanf("%lld",&n);
long long a=n%M,b=(n+1)%M,c=(2*(n%M)+1)%M;printf("%lld\n",a*b%M*c%M*INV6%M);}
