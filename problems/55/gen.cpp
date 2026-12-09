#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("5\n1 3 6 13 66\n4\n2 6 66 100\n"); return 0; }
 auto mk=[&](int n,long long M){ set<long long>s; while((int)s.size()<n) s.insert(R(-M,M)); vector<long long>a(s.begin(),s.end()); printf("%d\n",n); for(int i=0;i<n;i++) printf("%lld%c",a[i],i+1==n?'\n':' '); };
 int n= t==2?1: t<=4? R(1,8): t<=6?1000:200000; int m= t==2?1: t<=4? R(1,8): t==6?10:200000; long long M= t<=4?10: t==7?250000: t==8?1000000000: 400000;
 if(t==9){ printf("%d\n",n); for(int i=0;i<n;i++) printf("%d%c",2*i,i+1==n?'\n':' '); printf("%d\n",m); for(int i=0;i<m;i++) printf("%d%c",2*i+1,i+1==m?'\n':' '); return 0; }
 mk(n,max(M,(long long)n)); mk(m,max(M,(long long)m));
}
