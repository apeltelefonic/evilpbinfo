#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*131);
 if(t==1){puts("5\n6 1 6 1 6");return 0;}
 int n = t<4?10:100000; long long L = t<4?100:1000000000LL; printf("%d\n",n);
 for(int i=1;i<=n;i++){ long long x=(long long)(r()%(2*L+1))-L; if(t>=8) x = (i%2) ? L : -L; if(t==10) x=-x; printf("%lld%c",x,i==n?'\n':' '); } }
