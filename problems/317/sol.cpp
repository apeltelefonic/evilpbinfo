#include <cstdio>
#include <cstring>
#include <vector>
#include <algorithm>
static char s[2005];
int main(){scanf("%s",s);int n=strlen(s);std::vector<std::vector<char>>p(n,std::vector<char>(n,0));for(int i=n-1;i>=0;i--)for(int j=i;j<n;j++)p[i][j]=s[i]==s[j]&&(j-i<2||p[i+1][j-1]);
std::vector<int>d(n+1,0);d[0]=-1;for(int j=1;j<=n;j++){d[j]=1<<30;for(int i=0;i<j;i++)if(p[i][j-1])d[j]=std::min(d[j],d[i]+1);}printf("%d\n",d[n]);}
