#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*239);
if(t==1){puts("3 3\n1 2 3\n4 5 6\n7 8 9");return 0;}
if(t==2){puts("2 2\n5 5\n5 5");return 0;}
if(t==3){puts("1 1\n-3");return 0;}
int n=t<6?6:1000,m=t<6?7:1000;printf("%d %d\n",n,m);
if(t==9){vector<vector<long long>>a(n,vector<long long>(m));for(auto&row:a)for(auto&x:row)x=(long long)(r()%2000000001)-1000000000;int i0=r()%n,j0=r()%m;
 for(int j=0;j<m;j++)a[i0][j]=1+r()%1000000000;for(int i=0;i<n;i++)a[i][j0]=-1-(long long)(r()%1000000000);a[i0][j0]=0;
 for(auto&row:a){for(auto x:row)printf("%lld ",x);puts("");}return 0;}
for(int i=0;i<n;i++){for(int j=0;j<m;j++){long long x;if(t==4||t==6)x=(long long)i*m+j;else if(t==7)x=(long long)(n-i)*m+j;else if(t==8)x=r()%2;else x=(long long)(r()%2000000001)-1000000000;if(t==5)x=r()%3;printf("%lld ",x);}puts("");}}
