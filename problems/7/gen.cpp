#include <cstdio>
#include <random>
#include <cstdlib>
int main(int c,char**v){ int t=atoi(v[1]); std::mt19937 r(t*6661);
 if(t==1){puts("8\n-6 6 -6 6 6 -66 6 6");return 0;}
 int n = t<4?12:200000; printf("%d\n",n); long long L = t<4?10:1000000000LL;
 for(int i=0;i<n;i++){ long long x = (long long)(r()%(2*L+1))-L; if(t==5||t==3) x = -(long long)(r()%L)-1; if(t==8) x = (long long)(r()%7)-3; if(t==9) x=L;
   printf("%lld%c",x,i+1==n?'\n':' '); } }
