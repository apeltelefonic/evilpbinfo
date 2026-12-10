#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*263);
if(t==1){puts("3\n2 7 6\n9 5 1\n4 3 8");return 0;}
if(t==2){puts("1\n-5");return 0;}
if(t==3){puts("2\n1 1\n1 1");return 0;}
if(t==4){puts("3\n1 2 3\n3 1 2\n2 3 1");return 0;}
int n=t<7?5:t<9?999:1000;if(t==6)n=4;vector<vector<long long>>a(n,vector<long long>(n));
if(n%2){int i=0,j=n/2;for(int k=1;k<=n*n;k++){a[i][j]=k;int ni=(i-1+n)%n,nj=(j+1)%n;if(a[ni][nj]){ni=(i+1)%n;nj=j;}i=ni;j=nj;}}
else{long long x=(long long)(r()%1000000);for(auto&row:a)for(auto&y:row)y=x;}
if(t==8||t==6){int i=r()%n,j=r()%n;a[i][j]++;}
if(t==10){a[0][0]++;a[0][1]--;a[1][0]--;a[1][1]++;}
printf("%d\n",n);for(auto&row:a){for(auto x:row)printf("%lld ",x);puts("");}}
