#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("3 5\n1 2 3\n4 5 6\n7 8 9\n"); return 0; }
 int n= t==2?1: t<=5?R(2,5): t<=7?50:300; long long ks[]={0,5,7,0,2,3,1000000000,999999999,6,999999998,4}; long long k=ks[t]; printf("%d %lld\n",n,k); for(int i=0;i<n;i++) for(int j=0;j<n;j++) printf("%lld%c",R(-1000000,1000000),j+1==n?'\n':' ');
}
