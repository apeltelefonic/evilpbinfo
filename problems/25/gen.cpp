#include <cstdio>
#include <cstdlib>
#include <random>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937_64 r(t*173);
 if(t==1){puts("3 4\n1 2 3 4\n6 6 6 -6\n5 5 0 0");return 0;}
 int n = t<4?5:500, m = t<4?6:500; long long L = t<4?10:1000000000LL; printf("%d %d\n",n,m);
 for(int i=0;i<n;i++){ for(int j=0;j<m;j++){ long long x=(long long)(r()%(2*L+1))-L; if(t==6) x=-(long long)(r()%L)-1; if(t==9) x=L; if(t==10) x=(j%2)?L:-L+1; printf("%lld%c",x,j+1==m?'\n':' '); } } }
