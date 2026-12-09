#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("3 4\n1 2 3 4\n10 -5 0 5\n6 6 -6 4\n"); return 0; }
 int n= t==2?1: t<=4?R(1,6): t<=6?50:500, m= t==2?1: t<=4?R(1,6): t<=6?40:500; long long M= t==5?2:1000000; printf("%d %d\n",n,m); for(int i=0;i<n;i++) for(int j=0;j<m;j++){ long long x=R(-M,M); if(t==8)x=-1000000; if(t==9)x=1000000; printf("%lld%c",x,j+1==m?'\n':' ');}
}
