#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("3\n1 6 6\n2 5 6\n0 3 9\n"); return 0; }
 int n= t==2?1: t<=4?R(2,6): t<=6?50:500; printf("%d\n",n); for(int i=0;i<n;i++) for(int j=0;j<n;j++){ long long x=R(-1000000,1000000); if(t==8) x= j>i?1000000:-1000000; if(t==9) x= j>i?-1000000:1000000; printf("%lld%c",x,j+1==n?'\n':' ');}
}
