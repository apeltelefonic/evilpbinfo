#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*179);
 if(t==1){puts("3\n6 0 6\n0 6 0\n6 0 6");return 0;}
 if(t==2){puts("1\n-666");return 0;}
 int n = t<4?4:(t<7?200:1000); long long L = t<4?10:1000000000LL; printf("%d\n",n);
 for(int i=0;i<n;i++) for(int j=0;j<n;j++){ long long x=(long long)(r()%(2*L+1))-L; if(t>=9) x=L; printf("%lld%c",x,j+1==n?'\n':' '); } }
