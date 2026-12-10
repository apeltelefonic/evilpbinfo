#include <bits/stdc++.h>
using namespace std;

int main(int c,char**v){int t=atoi(v[1]);mt19937 r(t*251);
if(t==1){puts("3\n1 2 3\n2 5 6\n3 6 9");return 0;}
if(t==2){puts("1\n7");return 0;}
if(t==3){puts("2\n1 2\n3 1");return 0;}
int n=t<6?6:1000;vector<vector<int>>a(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<=i;j++)a[i][j]=a[j][i]=(int)(r()%2000000001)-1000000000;
if(t==5||t==7||t==9){int i=r()%n,j=r()%n;if(i==j)j=(i+1)%n;a[i][j]++;}
printf("%d\n",n);for(auto&row:a){for(int x:row)printf("%d ",x);puts("");}}
