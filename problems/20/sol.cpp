#include <cstdio>
long long g(long long a,long long b){ while(b){ long long r=a%b; a=b; b=r; } return a; }
int main(){ int T; scanf("%d",&T); while(T--){ long long a,b; scanf("%lld %lld",&a,&b); printf("%lld\n", a/g(a,b)*b); } }
