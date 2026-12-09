#include <bits/stdc++.h>
using namespace std;
int main(int c,char**v){ int t=atoi(v[1]); mt19937_64 r(t*7919+43); auto R=[&](long long a,long long b){return a+(long long)(r()%(unsigned long long)(b-a+1));};
 if(t==1){ printf("3 4\n1 2 3 4\n5 6 7 8\n9 10 11 12\n"); return 0; }
 int dn[]={0,3,1,1,5,2,7,300,1,300,299}; int dm[]={0,4,1,6,1,7,2,300,300,1,300}; int n=dn[t], m=dm[t]; printf("%d %d\n",n,m); int k=0; for(int i=0;i<n;i++) for(int j=0;j<m;j++){ long long x= t<=6? ++k : R(0,1000000); printf("%lld%c",x,j+1==m?'\n':' ');}
}
